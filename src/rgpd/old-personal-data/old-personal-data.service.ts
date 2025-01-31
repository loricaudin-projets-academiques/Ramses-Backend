import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { OldPersonalData } from './dto/old-personal-data.model';
import { RgpdLog, TypeData } from '@prisma/client';
import { CreateRgpdLogModel } from '../rgpd-log/dto/createRgpdLog.model';
import { RgpdLogService } from '../rgpd-log/rgpd-log.service';
import {UserService} from "../../modules/user/user.service";
@Injectable()
export class OldPersonalDataService {

    private typeRgpdLogData: number = 2;
    private actionNameRgpdLogData: string = 'Vos Données';
    private typeRgpdLogCancel: number = 3;
    private actionNameRgpdLogCancel: string = 'Annulation';

    constructor(private prismaService: PrismaService,
        private userService: UserService,
        private rgpdLogService: RgpdLogService
    ) { }

    public async createOldSaveOfPersonalData(oldPersonalData: OldPersonalData): Promise<{ message: string }> {
        let message: string = '';
        const oldData = await this.prismaService.oldPersonalData.findMany({
            where: { userId: oldPersonalData.userId },
        })

        const user = await this.userService.getUserById(oldPersonalData.userId);

        if (oldPersonalData.firstName) {
            const firstNameOldData = oldData.find((data) => data.typeData === 'FIRSTNAME');
            const detail: string = `Modificatin du prénom (${user.firstName} => ${oldPersonalData.firstName})`;
            const rgpdLog = await this.createRgpdLogData(oldPersonalData.userId, detail);
            message += 'le prénom, ';
            if (firstNameOldData) {
                await this.updateOldPersonalDataById(firstNameOldData.id, user.firstName, rgpdLog.id, firstNameOldData.rgpdLogId);
            } else {
                await this.createOldPersonalData(oldPersonalData.userId, 'FIRSTNAME', user.firstName, rgpdLog.id);
            }
            await this.userService.updateFirstName(oldPersonalData.userId, oldPersonalData.firstName);
        }

        if (oldPersonalData.lastName) {
            message += 'le nom, '
            const detail: string = `Modificatin du nom de famille (${user.lastName} => ${oldPersonalData.lastName})`;
            const lastNameOldData = oldData.find((data) => data.typeData === 'LASTNAME');
            const rgpdLog = await this.createRgpdLogData(oldPersonalData.userId, detail);
            if (lastNameOldData) {
                await this.updateOldPersonalDataById(lastNameOldData.id, user.lastName, rgpdLog.id, lastNameOldData.rgpdLogId);
            } else {
                await this.createOldPersonalData(oldPersonalData.userId, 'LASTNAME', user.lastName, rgpdLog.id);
            }
            await this.userService.updateLastName(oldPersonalData.userId, oldPersonalData.lastName);
        }

        if (oldPersonalData.email) {
            message += "l'email, "
            const emailOldData = oldData.find((data) => data.typeData === 'EMAIL');
            const detail: string = `Modificatin de l'adresse email (${user.email} => ${oldPersonalData.email})`;
            const rgpdLog = await this.createRgpdLogData(oldPersonalData.userId, detail);
            if (emailOldData) {
                await this.updateOldPersonalDataById(emailOldData.id, user.email, rgpdLog.id, emailOldData.rgpdLogId);
            } else {
                await this.createOldPersonalData(oldPersonalData.userId, 'EMAIL', user.email, rgpdLog.id);
            }
            await this.userService.updateEmail(oldPersonalData.userId, oldPersonalData.email);
        }

        if (oldPersonalData.dateBorn) {
            message += "la date de naissance, "
            const dateBornOldData = oldData.find((data) => data.typeData === 'DATEBORN');
            const detail: string = `Modificatin du la date de naissance (${new Date(user.dateBorn).toLocaleDateString()} => ${new Date(oldPersonalData.dateBorn).toLocaleDateString()})`;
            const rgpdLog = await this.createRgpdLogData(oldPersonalData.userId, detail);
            if (dateBornOldData) {
                await this.updateOldPersonalDataById(dateBornOldData.id, user.email, rgpdLog.id, dateBornOldData.rgpdLogId);
            } else {
                await this.createOldPersonalData(oldPersonalData.userId, 'DATEBORN', user.dateBorn.toISOString(), rgpdLog.id);
            }
            await this.userService.updateDateBorn(oldPersonalData.userId, oldPersonalData.dateBorn);
        }

        message = 'Les données personnelles comme ' + message.replace(/, $/, '') + " ont été modifiés avec succès";
        return { message: message }
    }

    public getOldDataByRgpdLodId(rgpdLogId: number): Promise<any> {
        return this.prismaService.oldPersonalData.findUnique({
            where: {
                rgpdLogId: rgpdLogId
            }
        })
    }

    private async updateOldPersonalDataById(id: number, values: string, idNewRgpdLog: number, idOldRgpdLog: number): Promise<any> {
        await this.rgpdLogService.modifyStateRgpdLog(idOldRgpdLog, false);
        return this.prismaService.oldPersonalData.update({
            where: { id: id },
            data: {
                value: values,
                rgpdLogId: idNewRgpdLog
            }
        });
    }

    private async createOldPersonalData(userId: number, typeData: TypeData, values: string, idRgpdLog: number): Promise<any> {
        return this.prismaService.oldPersonalData.create({
            data: {
                userId: userId,
                typeData: typeData,
                value: values,
                rgpdLogId: idRgpdLog
            }
        });
    }

    private async createRgpdLogData(userId: number, detail: string): Promise<RgpdLog> {
        const newRgpLog: CreateRgpdLogModel = {
            userId: userId,
            action: this.actionNameRgpdLogData,
            typeAction: this.typeRgpdLogData,
            details: detail,
            state: true
        }
        return await this.rgpdLogService.createRgpdLog(newRgpLog);
    }

    private async createRgpdLogCancel(userId: number, detail: string): Promise<RgpdLog> {
        const newRgpLog: CreateRgpdLogModel = {
            userId: userId,
            action: this.actionNameRgpdLogCancel,
            typeAction: this.typeRgpdLogCancel,
            details: detail,
            state: false
        }
        return await this.rgpdLogService.createRgpdLog(newRgpLog);
    }

    public async resetOperation(idRgpdLog: number): Promise<{ message: string }> {
        const log: RgpdLog = await this.rgpdLogService.getRgpdLogById(idRgpdLog);
        const oldData = await this.getOldDataByRgpdLodId(log.id);
        const user = await this.userService.getUserById(oldData.userId);
        await this.rgpdLogService.modifyStateRgpdLog(log.id, false);
        let detail: string = 'Annulation du changement ';
        if (oldData.typeData === 'FIRSTNAME') {
            detail += `de prénom (${user.firstName} <= ${oldData.value})`;
            await this.userService.updateFirstName(oldData.userId, oldData.value);
        } else if (oldData.typeData === 'LASTNAME') {
            detail += `de nom (${user.lastName} <= ${oldData.value})`;
            await this.userService.updateLastName(oldData.userId, oldData.value);
        } else if (oldData.typeData === 'EMAIL') {
            detail += `de l'adresse email (${user.email} <= ${oldData.value})`;
            await this.userService.updateEmail(oldData.userId, oldData.value);
        } else if (oldData.typeData === 'DATEBORN') {
            detail += `de la date de naissance (${new Date(user.dateBorn).toLocaleDateString()} <= ${new Date(oldData.value).toLocaleDateString()})`;
            await this.userService.updateDateBorn(oldData.userId, oldData.value);
        }
        await this.createRgpdLogCancel(oldData.userId, detail);
        await this.deleteOldData(oldData.id);

        return { message: 'Annulation effectué' }
    }

    private async deleteOldData(idOldData: number): Promise<OldPersonalData> {
        return this.prismaService.oldPersonalData.delete({
            where: {
                id: idOldData
            }
        })
    }
}
