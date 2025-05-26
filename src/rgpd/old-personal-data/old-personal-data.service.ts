import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { OldPersonalDataModel } from './dto/old-personal-data.model';
import { RgpdLog, TypeData } from '@prisma/client';
import { CreateRgpdLogModel } from '../rgpd-log/dto/createRgpdLog.model';
import { RgpdLogService } from '../rgpd-log/rgpd-log.service';
import { UserService } from '../../modules/user/user.service';
import { OldPersonalData } from '@prisma/client';
import { MessageNotifModel } from '../notification-rgpd/dto/message-notif.model';
import { NotificationRgpd } from '@prisma/client';
import { RoleMessageRgpd } from '@prisma/client';
import { StateNotif } from '@prisma/client';

@Injectable()
export class OldPersonalDataService {
    private typeRgpdLogData: number = 2;
    private actionNameRgpdLogData: string = 'Vos Données';
    private typeRgpdLogCancel: number = 3;
    private typeRgpdLogSupress: number = 4;
    private actionNameRgpdLogCancel: string = 'Annulation';
    private actionSuppress: string = 'Suppression';

    constructor(
        private prismaService: PrismaService,
        private userService: UserService,
        private rgpdLogService: RgpdLogService,
    ) {}

    public async createOldSaveOfPersonalData(
        oldPersonalData: OldPersonalDataModel,
    ): Promise<{ message: string }> {
        let message: string = '';
        const oldData = await this.prismaService.oldPersonalData.findMany({
            where: { userId: oldPersonalData.userId },
        });

        const user = await this.userService.getUserById(oldPersonalData.userId);

        if (oldPersonalData.firstName) {
            const firstNameOldData = oldData.find(
                (data) => data.typeData === 'FIRSTNAME',
            );
            const detail: string = `Modificatin du prénom (${user.firstName} => ${oldPersonalData.firstName})`;
            const rgpdLog = await this.createRgpdLogData(
                oldPersonalData.userId,
                true,
                this.actionNameRgpdLogData,
                detail,
                this.typeRgpdLogData,
            );
            message += 'le prénom, ';
            if (firstNameOldData) {
                await this.updateOldPersonalDataById(
                    firstNameOldData.id,
                    user.firstName,
                    rgpdLog.id,
                    firstNameOldData.rgpdLogId,
                );
            } else {
                await this.createOldPersonalData(
                    oldPersonalData.userId,
                    'FIRSTNAME',
                    user.firstName,
                    rgpdLog.id,
                );
            }
            await this.userService.updateFirstName(
                oldPersonalData.userId,
                oldPersonalData.firstName,
            );
        }

        if (oldPersonalData.lastName) {
            message += 'le nom, ';
            const detail: string = `Modificatin du nom de famille (${user.lastName} => ${oldPersonalData.lastName})`;
            const lastNameOldData = oldData.find(
                (data) => data.typeData === 'LASTNAME',
            );
            const rgpdLog = await this.createRgpdLogData(
                oldPersonalData.userId,
                true,
                this.actionNameRgpdLogData,
                detail,
                this.typeRgpdLogData,
            );
            if (lastNameOldData) {
                await this.updateOldPersonalDataById(
                    lastNameOldData.id,
                    user.lastName,
                    rgpdLog.id,
                    lastNameOldData.rgpdLogId,
                );
            } else {
                await this.createOldPersonalData(
                    oldPersonalData.userId,
                    'LASTNAME',
                    user.lastName,
                    rgpdLog.id,
                );
            }
            await this.userService.updateLastName(
                oldPersonalData.userId,
                oldPersonalData.lastName,
            );
        }

        if (oldPersonalData.email) {
            message += "l'email, ";
            const emailOldData = oldData.find(
                (data) => data.typeData === 'EMAIL',
            );
            const detail: string = `Modificatin de l'adresse email (${user.email} => ${oldPersonalData.email})`;
            const rgpdLog = await this.createRgpdLogData(
                oldPersonalData.userId,
                true,
                this.actionNameRgpdLogData,
                detail,
                this.typeRgpdLogData,
            );
            if (emailOldData) {
                await this.updateOldPersonalDataById(
                    emailOldData.id,
                    user.email,
                    rgpdLog.id,
                    emailOldData.rgpdLogId,
                );
            } else {
                await this.createOldPersonalData(
                    oldPersonalData.userId,
                    'EMAIL',
                    user.email,
                    rgpdLog.id,
                );
            }
            await this.userService.updateEmail(
                oldPersonalData.userId,
                oldPersonalData.email,
            );
        }

        if (oldPersonalData.dateBorn) {
            message += 'la date de naissance, ';
            const dateBornOldData = oldData.find(
                (data) => data.typeData === 'DATEBORN',
            );
            const detail: string = `Modificatin du la date de naissance (${new Date(user.dateBorn).toLocaleDateString()} => ${new Date(oldPersonalData.dateBorn).toLocaleDateString()})`;
            const rgpdLog = await this.createRgpdLogData(
                oldPersonalData.userId,
                true,
                this.actionNameRgpdLogData,
                detail,
                this.typeRgpdLogData,
            );
            if (dateBornOldData) {
                await this.updateOldPersonalDataById(
                    dateBornOldData.id,
                    user.email,
                    rgpdLog.id,
                    dateBornOldData.rgpdLogId,
                );
            } else {
                await this.createOldPersonalData(
                    oldPersonalData.userId,
                    'DATEBORN',
                    user.dateBorn.toISOString(),
                    rgpdLog.id,
                );
            }
            await this.userService.updateDateBorn(
                oldPersonalData.userId,
                oldPersonalData.dateBorn,
            );
        }

        message =
            'Les données personnelles comme ' +
            message.replace(/, $/, '') +
            ' ont été modifiés avec succès';
        return { message: message };
    }

    public async createOldDataForDeletingSomething(
        userId: string,
        typeData: TypeData,
        message: string,
    ): Promise<OldPersonalDataModel> {
        const oldDataPerso = await this.prismaService.oldPersonalData.findMany({
            where: {
                userId: userId,
            },
        });

        const oldData = oldDataPerso.find((data) => data.typeData === typeData);

        const rgpdLog = await this.createRgpdLogData(
            userId,
            true,
            this.actionSuppress,
            message,
            this.typeRgpdLogSupress,
        );
        if (oldData) {
            return await this.updateOldPersonalDataById(
                oldData.id,
                '',
                rgpdLog.id,
                oldData.rgpdLogId,
            );
        } else {
            return await this.createOldPersonalData(
                userId,
                typeData,
                '',
                rgpdLog.id,
            );
        }
    }

    public getOldDataByRgpdLodId(rgpdLogId: number): Promise<OldPersonalData> {
        return this.prismaService.oldPersonalData.findUnique({
            where: {
                rgpdLogId: rgpdLogId,
            },
        });
    }

    private async updateOldPersonalDataById(
        id: string,
        values: string,
        idNewRgpdLog: number,
        idOldRgpdLog: number,
    ): Promise<any> {
        await this.rgpdLogService.modifyStateRgpdLog(idOldRgpdLog, false);
        return this.prismaService.oldPersonalData.update({
            where: { id: id },
            data: {
                value: values,
                rgpdLogId: idNewRgpdLog,
            },
        });
    }

    private async createOldPersonalData(
        userId: string,
        typeData: TypeData,
        values: string,
        idRgpdLog: number,
    ): Promise<any> {
        return this.prismaService.oldPersonalData.create({
            data: {
                id: '',
                userId: userId,
                typeData: typeData,
                value: values,
                rgpdLogId: idRgpdLog,
            },
        });
    }

    private async createRgpdLogData(
        userId: string,
        state: boolean,
        action: string,
        detail: string,
        typeAction: number,
    ): Promise<RgpdLog> {
        const newRgpLog: CreateRgpdLogModel = {
            userId: userId,
            action: action,
            typeAction: typeAction,
            details: detail,
            state: state,
        };
        return await this.rgpdLogService.createRgpdLog(newRgpLog);
    }

    public async resetOperation(
        idRgpdLog: string,
    ): Promise<{ message: string }> {
        const log: RgpdLog =
            await this.rgpdLogService.getRgpdLogById(idRgpdLog);
        const oldData = await this.getOldDataByRgpdLodId(log.id);
        const user = await this.userService.getUserById(oldData.userId);
        await this.rgpdLogService.modifyStateRgpdLog(log.id, false);
        let detail: string = 'Annulation du changement ';
        if (oldData.typeData === 'FIRSTNAME') {
            detail += `de prénom (${user.firstName} <= ${oldData.value})`;
            await this.userService.updateFirstName(
                oldData.userId,
                oldData.value,
            );
            await this.createRgpdLogData(
                oldData.userId,
                false,
                this.actionNameRgpdLogCancel,
                detail,
                this.typeRgpdLogCancel,
            );
        } else if (oldData.typeData === 'LASTNAME') {
            detail += `de nom (${user.lastName} <= ${oldData.value})`;
            await this.userService.updateLastName(
                oldData.userId,
                oldData.value,
            );
            await this.createRgpdLogData(
                oldData.userId,
                false,
                this.actionNameRgpdLogCancel,
                detail,
                this.typeRgpdLogCancel,
            );
        } else if (oldData.typeData === 'EMAIL') {
            detail += `de l'adresse email (${user.email} <= ${oldData.value})`;
            await this.userService.updateEmail(oldData.userId, oldData.value);
            await this.createRgpdLogData(
                oldData.userId,
                false,
                this.actionNameRgpdLogCancel,
                detail,
                this.typeRgpdLogCancel,
            );
        } else if (oldData.typeData === 'DATEBORN') {
            detail += `de la date de naissance (${new Date(user.dateBorn).toLocaleDateString()} <= ${new Date(oldData.value).toLocaleDateString()})`;
            await this.userService.updateDateBorn(
                oldData.userId,
                new Date(oldData.value),
            );
            await this.createRgpdLogData(
                oldData.userId,
                false,
                this.actionNameRgpdLogCancel,
                detail,
                this.typeRgpdLogCancel,
            );
        } else {
            this.sendNotificationFromUserByCancelingSuppress(
                user.id,
                oldData.typeData,
            );
        }
        await this.deleteOldData(oldData.id);

        return { message: 'Annulation effectué' };
    }

    private async deleteOldData(
        idOldData: string,
    ): Promise<OldPersonalDataModel> {
        return this.prismaService.oldPersonalData.delete({
            where: {
                id: idOldData,
            },
        });
    }

    ///////////////////////////////////////////////////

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
                'Rétractation sur la demande de suppression de vos notes.',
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
                'Rétractation sur la demande de suppression de vos données sur votre emploie du temps.',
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
                'Rétractation sur la demande de suppression de vos données personnelles.',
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
                'Rétractation sur la demande de suppression de vos données de stages/alternances.',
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
                'Rétractation sur la demande de suppression de votre compte.',
            messageToUserLog:
                'Vous avez demandé la suppression de votre compte.',
        },
    ];

    public async sendNotificationFromUserByCancelingSuppress(
        userId: string,
        typeData: TypeData,
    ): Promise<NotificationRgpd> {
        const type: number = this.typeData.findIndex(
            (t) => t.data === typeData,
        );

        const data: TypeData = this.typeData[type].cancelData;
        const message: string = this.typeData[type].messageToAdminRefused;
        const newNotif = await this.createNotificationRgpd(
            userId,
            'NOTADMIN',
            message,
            data,
            'NOT_YET',
        );
        return newNotif;
    }

    public async createNotificationRgpd(
        userId: string,
        sendByWho: RoleMessageRgpd,
        message: string,
        purpose: TypeData,
        stateNotif: StateNotif,
    ): Promise<NotificationRgpd> {
        const newNotif = await this.prismaService.notificationRgpd.create({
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
}
