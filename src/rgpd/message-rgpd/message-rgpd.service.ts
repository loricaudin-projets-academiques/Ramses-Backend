import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { UserService } from '../../modules/user/user.service';
import { User, MessageRgpd } from '@prisma/client';
import { RetourMessageModel } from './dto/retour-message.model';
import { RoleMessageRgpd } from '@prisma/client';
import { RoleService } from '../../modules/role/role.service';

@Injectable()
export class MessageRgpdService {
    constructor(
        private prismaService: PrismaService,
        private userService: UserService,
        private roleController: RoleService,
    ) {}
    private firstMessageWarning: { id: number; message: string }[] = [
        {
            id: 1,
            message: 'Bonjour',
        },
        {
            id: 2,
            message: 'Je suis votre assistance utilisateur',
        },
        {
            id: 3,
            message:
                'Mon but est de vous aider en cas de problème lié à vos droits selon le RGPD, ainsi que de répondre à vos question et à faciliter l’éxécution de vos droits de rétractation',
        },
    ];

    public async sendMessageNotByAdmin(
        userId: string,
        message: string,
    ): Promise<RetourMessageModel> {
        const resultat: RetourMessageModel = {
            state: false,
            message: "erreur lors de l'envoie du message",
            value: undefined,
        };
        // TODO pour eliott: modifier pour ne plus passer par role
        const role = await this.roleController.getRoleByName('Admin');
        const userAdmin: User[] = await this.userService.getAllUsersByRoleId(role.id);
        if (userAdmin.length > 0) {
            const newMessage = await this.createMessage(
                message,
                userId,
                userAdmin[0].id,
                'NOTADMIN',
            );
            resultat.state = true;
            resultat.message = 'message envoyé';
            resultat.value = newMessage;
        } else {
            resultat.state = false;
            resultat.message =
                "Le service support à l'aide aux utilisateurs n'est pas disponible";
        }
        return resultat;
    }

    public async getAllMessageByUserId(
        userId: string,
    ): Promise<RetourMessageModel> {
        const resultat: RetourMessageModel = {
            state: false,
            message: "erreur lors de l'envoie du message",
            value: undefined,
        };
        const user: User = await this.userService.getUserById(userId);
        let message = await this.prismaService.messageRgpd.findMany({
            where: {
                OR: [
                    {
                        AND: [{ senderId: userId }, { sendByWho: 'NOTADMIN' }],
                    },
                    {
                        AND: [{ receiverId: userId }, { sendByWho: 'ADMIN' }],
                    },
                ],
            },
            orderBy: {
                createdAt: 'asc',
            },
        });

        // if (user.role == 'ADMIN') {
        //     const adminMessages = message.filter(message => message.sendByWho === 'ADMIN');
        //     const newAdminMessage: MessageRgpd[] = [];
        //     for (const newMessageAdmin of adminMessages) {
        //         newAdminMessage.push({
        //             id: newMessageAdmin.id,
        //             message: newMessageAdmin.message,
        //             senderId: "",
        //             receiverId: newMessageAdmin.receiverId,
        //             view: newMessageAdmin.view,
        //             sendByWho: newMessageAdmin.sendByWho,
        //             createdAt: newMessageAdmin.createdAt
        //         })
        //     }

        //     const userMessages = message.filter(message => message.sendByWho === 'NOTADMIN');
        //     message = [...newAdminMessage, ...userMessages].sort((a, b) =>
        //         new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        //     );
        // }

        // TODO : eliott

        if (message.length > 0) {
            resultat.state = true;
            resultat.message = 'Tous les messages ont été obtenue';
            resultat.value = message;
            return resultat;
        } else {
            resultat.state = true;
            resultat.message = 'Aucun message, ajout de messages prédéfinis';
            resultat.value =
                await this.sendFirstMessageIntroductionToUser(userId);
            return resultat;
        }
    }

    private async sendFirstMessageIntroductionToUser(
        userId: string,
    ): Promise<MessageRgpd[]> {
        const role = await this.roleController.getRoleByName('Admin');
        const userAdmin: User[] = await this.userService.getAllUsersByRoleId(role.id);
        const adminId = userAdmin[0].id;
        let messageTab: MessageRgpd[] = [];
        for (const message of this.firstMessageWarning) {
            const newMessage = await this.createMessage(
                message.message,
                adminId,
                userId,
                'ADMIN',
            );
            messageTab.push(newMessage);
        }
        return messageTab;
    }

    public async sendMessageByAdmin(
        adminId: string,
        userId: string,
        message: string,
    ): Promise<RetourMessageModel> {
        try {
            const newMessage = await this.createMessage(
                message,
                adminId,
                userId,
                'ADMIN',
            );
            const retour: RetourMessageModel = {
                state: true,
                message: 'message envoyé',
                value: newMessage,
            };
            return retour;
        } catch (error) {
            const retour: RetourMessageModel = {
                state: false,
                message: "erreur lors de l'envoie du message",
                value: undefined,
            };
            return retour;
        }
    }

    public async createMessage(
        message: string,
        senderId: string,
        receiverId: string,
        sendByWho: RoleMessageRgpd,
    ): Promise<MessageRgpd> {
        return this.prismaService.messageRgpd.create({
            data: {
                message,
                senderId,
                receiverId,
                sendByWho,
            },
        });
    }

    public async getHowManyMessageNotReadForUser(
        userId: string,
    ): Promise<{ notif: number }> {
        const notif = { notif: 0 };
        const message = await this.prismaService.messageRgpd.findMany({
            where: {
                AND: [
                    { receiverId: userId },
                    { sendByWho: 'ADMIN' },
                    { view: false },
                ],
            },
        });
        notif.notif = message.length;
        return notif;
    }

    public async getHowManyMessageNotReadForAdmin(
        userId: string,
    ): Promise<{ notif: number }> {
        const notif = { notif: 0 };
        const message = await this.prismaService.messageRgpd.findMany({
            where: {
                AND: [
                    { senderId: userId },
                    { sendByWho: 'NOTADMIN' },
                    { view: false },
                ],
            },
        });
        notif.notif = message.length;
        return notif;
    }

    public async resetNotifMessageForUser(userId: string): Promise<void> {
        const messages = await this.prismaService.messageRgpd.findMany({
            where: {
                AND: [
                    { receiverId: userId },
                    { sendByWho: 'ADMIN' },
                    { view: false },
                ],
            },
        });

        const result = [];
        for (const message of messages) {
            const newMessage = await this.updateMessageView(message.id, true);
            result.push(newMessage);
        }
    }

    public async resetNotifMessageForAdmin(userId: string): Promise<void> {
        const messages = await this.prismaService.messageRgpd.findMany({
            where: {
                AND: [
                    { senderId: userId },
                    { sendByWho: 'NOTADMIN' },
                    { view: false },
                ],
            },
        });

        const result = [];
        for (const message of messages) {
            const newMessage = await this.updateMessageView(message.id, true);
            result.push(newMessage);
        }
    }

    async updateMessageView(id: number, view: boolean): Promise<MessageRgpd> {
        return this.prismaService.messageRgpd.update({
            where: { id },
            data: { view },
        });
    }
}
