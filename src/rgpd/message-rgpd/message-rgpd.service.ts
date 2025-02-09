import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { UserService } from 'src/modules/user/user.service';
import { User, MessageRgpd } from '@prisma/client';
import { RetourMessageModel } from './dto/retour-message.model';

@Injectable()
export class MessageRgpdService {

    constructor(private prismaService: PrismaService,
        private userService: UserService
    ) { }

    private firstMessageWarning: { id: number, message: string }[] = [
        {
            id: 1,
            message: "Bonjour"
        },
        {
            id: 2,
            message: "Je suis votre assistance utilisateur"
        },
        {
            id: 3,
            message: "Mon but est de vous aider en cas de problème lié à vos droits selon le RGPD, ainsi que de répondre à vos question et à faciliter l’éxécution de vos droits de rétractation"
        }
    ];

    public async sendMessageNotByAdmin(userId: number, message: string): Promise<RetourMessageModel> {
        const resultat: RetourMessageModel = {
            state: false,
            message: "erreur lors de l'envoie du message",
            value: undefined
        }
        const userAdmin: User[] = await this.userService.getAllUserAdmin();
        if (userAdmin.length > 0) {
            const newMessage = await this.createMessage(message, userId, userAdmin[0].id);
            resultat.state = true;
            resultat.message = "message envoyé";
            resultat.value = newMessage;
        } else {
            resultat.state = false;
            resultat.message = "Le service support à l'aide aux utilisateurs n'est pas disponible";
        }
        return resultat;
    }

    public async getAllMessageByUserId(userId: number): Promise<RetourMessageModel> {
        const resultat: RetourMessageModel = {
            state: false,
            message: "erreur lors de l'envoie du message",
            value: undefined
        }
        const message = await this.prismaService.messageRgpd.findMany({
            where: {
                OR: [
                    { senderId: userId },
                    { receiverId: userId }
                ],
            },
            orderBy: {
                createdAt: 'asc',
            },
        });
        if (message.length > 0) {
            resultat.state = true;
            resultat.message = "Tous les messages ont été obtenue";
            resultat.value = message;
            return resultat;
        } else {
            resultat.state = true;
            resultat.message = "Aucun message, ajout de messages prédéfinis";
            resultat.value = await this.sendFirstMessageIntroductionToUser(userId);
            return resultat;
        }
    }

    private async sendFirstMessageIntroductionToUser(userId: number): Promise<MessageRgpd[]> {
        const userAdmin: User[] = await this.userService.getAllUserAdmin();
        const adminId = userAdmin[0].id;
        let messageTab: MessageRgpd[] = [];
        for (const message of this.firstMessageWarning) {
            const newMessage = await this.createMessage(message.message, adminId, userId);
            messageTab.push(newMessage);
        }
        return messageTab;
    }

    public async createMessage(message: string, senderId: number, receiverId: number): Promise<MessageRgpd> {
        return this.prismaService.messageRgpd.create({
            data: {
                message,
                senderId,
                receiverId
            }
        });
    }
}
