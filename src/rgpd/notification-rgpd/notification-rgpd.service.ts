import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationRgpd, RoleMessageRgpd, TypeData } from '@prisma/client';
import { MessageNotifModel } from './dto/message-notif.model';
import { StateNotif } from '@prisma/client';
import { OldPersonalDataService } from '../old-personal-data/old-personal-data.service';
import { RgpdLogService } from '../rgpd-log/rgpd-log.service';
import { UserService } from '../../modules/user/user.service';

@Injectable()
export class NotificationRgpdService {
    private typeData: MessageNotifModel[] = [
        {
            id: 1,
            data: 'DELETED_GRADES',
            messageToUserAccepted:
                'Votre demande de suppresion de données de notes a été accepté.',
            messageToUserRefused:
                'Votre demande de suppresion de données de notes a été refusé.',
            messageToAdminAccepted:
                "L'utilisateur demande la suppresion de ses données de notes.",
            messageToAdminRefused:
                "L'utilisateur ne souhaite plus supprimer ses données de notes.",
            cancelData: 'CANCELED_DELETED_GRADES',
            messageToUserLogCancel:
                'Rétractation sur la demande de suppression de vos notes',
            messageToUserLog:
                'Vous avez demandé la suppresion de vos données de notes.',
        },
        {
            id: 2,
            data: 'DELETED_TIMETABLE',
            messageToUserAccepted:
                'Votre demande de suppression concernant votre emploi du temps a été accepté.',
            messageToUserRefused:
                'Votre demande de suppression concernant votre emploi du temps a été refusé.',
            messageToAdminAccepted:
                "L'utilisateur demande la suppresion de ses données concernant son emploi du temps.",
            messageToAdminRefused:
                "L'utilisateur ne souhaite plus supprimer ses données d'emploie du temps.",
            cancelData: 'CANCELED_DELETED_TIMETABLE',
            messageToUserLogCancel:
                'Rétractation sur la demande de suppression de vos données sur votre emploie du temps',
            messageToUserLog:
                'Vous avez demandé la suppresion de vos données concernant votre emploi du temps.',
        },
        {
            id: 3,
            data: 'DELETED_PERSONAL_DATA',
            messageToUserAccepted:
                'Votre demande de suppression concernant vos données personnelles a été accepté.',
            messageToUserRefused:
                'Votre demande de suppression concernant vos données personnelles a été refusé.',
            messageToAdminAccepted:
                "L'utilisateur demande la suppresion de ses données personnelles.",
            messageToAdminRefused:
                "L'utilisateur ne souhaite plus supprimer ses données.",
            cancelData: 'CANCELED_DELETED_PERSONAL_DATA',
            messageToUserLogCancel:
                'Rétractation sur la demande de suppression de vos données personnelles',
            messageToUserLog:
                'Vous avez demandé la suppresion de vos données personnelles.',
        },
        {
            id: 4,
            data: 'DELETED_INTERNSHIP',
            messageToUserAccepted:
                'Votre demande de suppresdion de données concernant les stages/alternances a été accepté.',
            messageToUserRefused:
                'Votre Demande de suppresdion de données concernant les stages/alternances été refusé.',
            messageToAdminAccepted:
                "L'utilisateur demande la suppresion de ses données concernant les stages/alternances.",
            messageToAdminRefused:
                "L'utilisateur ne souhaite plus supprimer ses donneés de stages/alternances.",
            cancelData: 'CANCELED_DELETED_INTERNSHIP',
            messageToUserLogCancel:
                'Rétractation sur la demande de suppression de vos données de stages/alternances',
            messageToUserLog:
                'Vous avez demandé la suppresion de vos données concernant les stages/alternances.',
        },
        {
            id: 5,
            data: 'DELETED_ALL',
            messageToUserAccepted:
                'Votre demande de suppression de votre compte a été accepté.',
            messageToUserRefused:
                'Votre Demande de suppression de votre compte a été refusé.',
            messageToAdminAccepted:
                "L'utilisateur demande la suppression de son compte.",
            messageToAdminRefused:
                "L'utilisateur ne souhaite plus supprimer son compte.",
            cancelData: 'CANCELED_DELETED_ALL',
            messageToUserLogCancel:
                'Rétractation sur la demande de suppression de votre compte',
            messageToUserLog:
                'Vous avez demandé la suppression de votre compte.',
        },
    ];

    constructor(
        private prisma: PrismaService,
        private oldPersonalDataService: OldPersonalDataService,
        private rgpdLogService: RgpdLogService,
        private userService: UserService,
    ) {}

    public async getAllNotificationRgpdForUser(
        userId: string,
    ): Promise<NotificationRgpd[]> {
        try {
            const notifs: NotificationRgpd[] =
                await this.prisma.notificationRgpd.findMany({
                    where: {
                        AND: [{ userId: userId }, { sendByWho: 'ADMIN' }],
                    },
                });
            return notifs;
        } catch (error) {
            const notifs: NotificationRgpd[] = [];
            return notifs;
        }
    }

    public async getAllNotificationRgpdForAdmin(
        userId: string,
    ): Promise<NotificationRgpd[]> {
        try {
            const notifs: NotificationRgpd[] =
                await this.prisma.notificationRgpd.findMany({
                    where: {
                        AND: [{ userId: userId }, { sendByWho: 'NOTADMIN' }],
                    },
                });
            return notifs;
        } catch (error) {
            const notifs: NotificationRgpd[] = [];
            return notifs;
        }
    }

    public async getNbNotificationNotViewByUser(
        userId: string,
    ): Promise<{ nbNotif: number }> {
        try {
            const notifs: NotificationRgpd[] =
                await this.prisma.notificationRgpd.findMany({
                    where: {
                        AND: [
                            { userId: userId },
                            { sendByWho: 'ADMIN' },
                            { view: false },
                        ],
                    },
                });
            const notif = { nbNotif: notifs.length };
            return notif;
        } catch (error) {
            const notif = { nbNotif: 0 };
            return notif;
        }
    }

    public async getNbNotificationNotViewByAdmin(
        userId: string,
    ): Promise<{ nbNotif: number }> {
        try {
            let notifs: NotificationRgpd[] = [];
            notifs = await this.prisma.notificationRgpd.findMany({
                where: {
                    AND: [
                        { userId: userId },
                        { sendByWho: 'NOTADMIN' },
                        { view: false },
                    ],
                },
            });
            const notif = { nbNotif: notifs.length };
            return notif;
        } catch (error) {
            const notif = { nbNotif: 0 };
            return notif;
        }
    }

    public async sendNotifFromUser(
        userId: string,
        typeData: number,
    ): Promise<NotificationRgpd> {
        try {
            const type: number = this.typeData.findIndex(
                (t) => t.id === typeData,
            );

            const notif: NotificationRgpd[] =
                await this.prisma.notificationRgpd.findMany({
                    where: {
                        AND: [
                            { userId: userId },
                            { stateNotif: 'NOT_YET' },
                            { sendByWho: 'NOTADMIN' },
                            { purpose: this.typeData[type].data },
                        ],
                    },
                });

            if (notif.length > 0) {
                return null;
            } else {
                this.oldPersonalDataService.createOldDataForDeletingSomething(
                    userId,
                    this.typeData[type].data,
                    this.typeData[type].messageToUserLog,
                );
                const data: TypeData = this.typeData[type].data;
                const message: string =
                    this.typeData[type].messageToAdminAccepted;
                const newNotif = await this.createNotificationRgpd(
                    userId,
                    'NOTADMIN',
                    message,
                    data,
                    'NOT_YET',
                );
                return newNotif;
            }
        } catch (error) {
            return null;
        }
    }

    public async sendNotifFromAdmin(
        userId: string,
        idNotif: number,
        state: number,
    ): Promise<NotificationRgpd> {
        let message: string = '';
        let stateNotif!: StateNotif;

        const notif = await this.getNotifByAdmin(idNotif);
        let type!: number;
        let typeOfData: boolean = false;
        let data!: TypeData;

        if (
            notif.purpose == 'CANCELED_DELETED_ALL' ||
            notif.purpose == 'CANCELED_DELETED_INTERNSHIP' ||
            notif.purpose == 'CANCELED_DELETED_TIMETABLE' ||
            notif.purpose == 'CANCELED_DELETED_GRADES' ||
            notif.purpose == 'CANCELED_DELETED_PERSONAL_DATA'
        ) {
            typeOfData = true;
            type = this.typeData.findIndex(
                (t) => t.cancelData === notif.purpose,
            );
            data = this.typeData[type].cancelData;
        } else {
            type = this.typeData.findIndex((t) => t.data === notif.purpose);
            data = this.typeData[type].data;
        }

        if (state === 0) {
            if (typeOfData) {
                message =
                    this.typeData[type].messageToUserLogCancel + ' accepté';
            } else {
                message = this.typeData[type].messageToUserAccepted;
            }
            stateNotif = 'ACCEPTED';
        } else {
            if (typeOfData) {
                message =
                    this.typeData[type].messageToUserLogCancel + ' refusé';
            } else {
                message = this.typeData[type].messageToUserRefused;
            }
            stateNotif = 'REFUSED';
        }

        if (notif.stateNotif === 'NOT_YET') {
            const oldNotif = await this.prisma.notificationRgpd.update({
                where: {
                    id: notif.id,
                },
                data: {
                    stateNotif: stateNotif,
                },
            });
            const newNotif = await this.createNotificationRgpd(
                userId,
                'ADMIN',
                message,
                data,
                stateNotif,
            );
            if (state === 0) {
                this.setActionUserDeleting(userId, notif.purpose);
            }
            return oldNotif;
        } else {
            return null;
        }
    }

    setActionUserDeleting(userId: string, typeDeleting: TypeData) {
        if (typeDeleting == 'DELETED_ALL') {
            this.userService.deleteAllDataUserByUserId(userId);
        }
    }

    public async createNotificationRgpd(
        userId: string,
        sendByWho: RoleMessageRgpd,
        message: string,
        purpose: TypeData,
        stateNotif: StateNotif,
    ): Promise<NotificationRgpd> {
        const newNotif = await this.prisma.notificationRgpd.create({
            data: {
                userId: userId,
                sendByWho: sendByWho,
                message: message,
                purpose: purpose,
                stateNotif: stateNotif,
            },
        });
        return newNotif;
    }

    public async getNotifByAdmin(notifId: number): Promise<NotificationRgpd> {
        return this.prisma.notificationRgpd.findUnique({
            where: {
                id: notifId,
            },
        });
    }

    public async resetNotifNotViewByAdmin(userId: string): Promise<any> {
        return await this.prisma.notificationRgpd.updateMany({
            where: {
                AND: [
                    { userId: userId },
                    { sendByWho: 'NOTADMIN' },
                    { view: false },
                ],
            },
            data: {
                view: true,
            },
        });
    }

    public async resetNotifNotViewByUser(userId: string): Promise<any> {
        return await this.prisma.notificationRgpd.updateMany({
            where: {
                AND: [
                    { userId: userId },
                    { sendByWho: 'ADMIN' },
                    { view: false },
                ],
            },
            data: {
                view: true,
            },
        });
    }
}
