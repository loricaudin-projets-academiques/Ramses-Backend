import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateScheduleDto } from './dto/create-schedule.dto';
import { UpdateScheduleDto } from './dto/update-schedule.dto';

@Injectable()
export class ScheduleService {
    constructor(private prisma: PrismaService) {}
    constructor(private prisma: PrismaService) {}

    async createSchedule(data: CreateScheduleDto) {
        return this.prisma.schedule.create({ data });
    }
    async createSchedule(data: CreateScheduleDto) {
        return this.prisma.schedule.create({ data });
    }

    async getAllSchedules(includeArchived: boolean = false) {
        return this.prisma.schedule.findMany({
            where: includeArchived
                ? {}
                : { course: { status: { not: 'archived' } } },
            include: { teacher: true, group: true },
        });
    }
    async getAllSchedules(includeArchived: boolean = false) {
        return this.prisma.schedule.findMany({
            where: includeArchived
                ? {}
                : { course: { status: { not: 'archived' } } },
            include: { teacher: true, group: true },
        });
    }

    async getScheduleById(id: number) {
        return this.prisma.schedule.findUnique({
            where: { id },
        });
    }

    async getSchedulesByIds(ids: number[]) {
        let schedules: any[];

        for (const id of ids) {
            schedules.push(await this.getScheduleById(id));
        }

        return schedules;
    }

    async updateSchedule(id: number, data: UpdateScheduleDto) {
        return this.prisma.schedule.update({
            where: { id },
            data: {
                courseName: data.courseName,
                startTime: data.startTime,
                endTime: data.endTime,
                ...(data.roomId
                    ? { room: { connect: { id: data.roomId } } }
                    : {}),
                ...(data.teacherId
                    ? { teacher: { connect: { id: data.teacherId } } }
                    : {}),
                ...(data.groupId
                    ? { group: { connect: { id: data.groupId } } }
                    : {}),
            },
        });
    }
    async updateSchedule(id: number, data: UpdateScheduleDto) {
        return this.prisma.schedule.update({
            where: { id },
            data: {
                courseName: data.courseName,
                startTime: data.startTime,
                endTime: data.endTime,
                ...(data.roomId
                    ? { room: { connect: { id: data.roomId } } }
                    : {}),
                ...(data.teacherId
                    ? { teacher: { connect: { id: data.teacherId } } }
                    : {}),
                ...(data.groupId
                    ? { group: { connect: { id: data.groupId } } }
                    : {}),
            },
        });
    }

    async archiveSchedule(id: number) {
        const schedule = await this.prisma.schedule.findUnique({
            where: { id },
            select: { roomId: true },
        });
    async archiveSchedule(id: number) {
        const schedule = await this.prisma.schedule.findUnique({
            where: { id },
            select: { roomId: true },
        });

        if (!schedule?.roomId) {
            throw new Error('Schedule has no associated room.');
        }
        if (!schedule?.roomId) {
            throw new Error('Schedule has no associated room.');
        }

        return this.prisma.room.update({
            where: { id: schedule.roomId },
            data: { type: 'CLASSROOM' },
        });
    }
        return this.prisma.room.update({
            where: { id: schedule.roomId },
            data: { type: 'CLASSROOM' },
        });
    }

    async getValidatedHoursByProfessor(
        teacherId: string,
    ): Promise<
        { resourceId: number; hours: { CM: number; TD: number; TP: number } }[]
    > {
        // Récupérer toutes les sessions validées pour ce professeur
        const sessions = await this.prisma.schedule.findMany({
            where: {
                teacherId,
                validate: true,
            },
        });
    async getValidatedHoursByProfessor(
        teacherId: string,
    ): Promise<
        { resourceId: number; hours: { CM: number; TD: number; TP: number } }[]
    > {
        // Récupérer toutes les sessions validées pour ce professeur
        const sessions = await this.prisma.schedule.findMany({
            where: {
                teacherId,
                validate: true,
            },
        });

        // Regrouper par resourceId
        const resultMap = new Map<
            number,
            { CM: number; TD: number; TP: number }
        >();
        sessions.forEach((session) => {
            const resourceId = session.ressourceId; // Assurez-vous que la relation est définie
            if (!resultMap.has(resourceId)) {
                resultMap.set(resourceId, { CM: 0, TD: 0, TP: 0 });
            }
            const entry = resultMap.get(resourceId)!;
            if (session.courseName.includes('CM')) {
                entry.CM += 2;
            } else if (session.courseName.includes('TD')) {
                entry.TD += 2;
            } else if (session.courseName.includes('TP')) {
                entry.TP += 2;
            }
        });
        const resultArray = [];
        for (const [resourceId, hours] of resultMap.entries()) {
            resultArray.push({ resourceId, hours });
        }
        return resultArray;
    }
        // Regrouper par resourceId
        const resultMap = new Map<
            number,
            { CM: number; TD: number; TP: number }
        >();
        sessions.forEach((session) => {
            const resourceId = session.ressourceId; // Assurez-vous que la relation est définie
            if (!resultMap.has(resourceId)) {
                resultMap.set(resourceId, { CM: 0, TD: 0, TP: 0 });
            }
            const entry = resultMap.get(resourceId)!;
            if (session.courseName.includes('CM')) {
                entry.CM += 2;
            } else if (session.courseName.includes('TD')) {
                entry.TD += 2;
            } else if (session.courseName.includes('TP')) {
                entry.TP += 2;
            }
        });
        const resultArray = [];
        for (const [resourceId, hours] of resultMap.entries()) {
            resultArray.push({ resourceId, hours });
        }
        return resultArray;
    }

    // Nouvelle fonction : récupère pour un professeur, pour chaque ressource, les détails de la ressource et les heures validées
    async getValidatedHoursForAllResources(
        teacherId: string,
    ): Promise<
        {
            resource: any;
            validatedHours: { CM: number; TD: number; TP: number };
        }[]
    > {
        const validated = await this.getValidatedHoursByProfessor(teacherId);
        // Pour chaque resourceId, récupérez les détails de la ressource
        const results = await Promise.all(
            validated.map(async (entry) => {
                const resource = await this.prisma.ressource.findUnique({
                    where: { id: entry.resourceId },
                    select: {
                        id: true,
                        code: true,
                        nom: true,
                        description: true,
                        heuresCM: true,
                        heuresTD: true,
                        heuresTP: true,
                    },
                });
                return { resource, validatedHours: entry.hours };
            }),
        );
        return results;
    }
    // Nouvelle fonction : récupère pour un professeur, pour chaque ressource, les détails de la ressource et les heures validées
    async getValidatedHoursForAllResources(
        teacherId: string,
    ): Promise<
        {
            resource: any;
            validatedHours: { CM: number; TD: number; TP: number };
        }[]
    > {
        const validated = await this.getValidatedHoursByProfessor(teacherId);
        // Pour chaque resourceId, récupérez les détails de la ressource
        const results = await Promise.all(
            validated.map(async (entry) => {
                const resource = await this.prisma.ressource.findUnique({
                    where: { id: entry.resourceId },
                    select: {
                        id: true,
                        code: true,
                        nom: true,
                        description: true,
                        heuresCM: true,
                        heuresTD: true,
                        heuresTP: true,
                    },
                });
                return { resource, validatedHours: entry.hours };
            }),
        );
        return results;
    }

    async getValidatedHoursForResource(
        teacherId: string,
        ressourceId: number,
    ): Promise<{ CM: number; TD: number; TP: number }> {
        // Récupérer toutes les sessions validées pour ce professeur et cette ressource
        const sessions = await this.prisma.schedule.findMany({
            where: {
                teacherId,
                ressourceId,
                validate: true,
            },
        });
    async getValidatedHoursForResource(
        teacherId: string,
        ressourceId: number,
    ): Promise<{ CM: number; TD: number; TP: number }> {
        // Récupérer toutes les sessions validées pour ce professeur et cette ressource
        const sessions = await this.prisma.schedule.findMany({
            where: {
                teacherId,
                ressourceId,
                validate: true,
            },
        });

        // Comptez le nombre de sessions par type (supposons que courseName contient "CM", "TD" ou "TP")
        let countCM = 0;
        let countTD = 0;
        let countTP = 0;
        sessions.forEach((session) => {
            if (session.courseName.includes('CM')) {
                countCM++;
            } else if (session.courseName.includes('TD')) {
                countTD++;
            } else if (session.courseName.includes('TP')) {
                countTP++;
            }
        });
        // Comptez le nombre de sessions par type (supposons que courseName contient "CM", "TD" ou "TP")
        let countCM = 0;
        let countTD = 0;
        let countTP = 0;
        sessions.forEach((session) => {
            if (session.courseName.includes('CM')) {
                countCM++;
            } else if (session.courseName.includes('TD')) {
                countTD++;
            } else if (session.courseName.includes('TP')) {
                countTP++;
            }
        });

        // Chaque session vaut 2 heures
        return {
            CM: countCM * 2,
            TD: countTD * 2,
            TP: countTP * 2,
        };
    }

    async getPendingSessionsForProfessor(teacherId: string): Promise<any[]> {
        return await this.prisma.schedule.findMany({
            where: {
                teacherId,
                validate: false,
            },
        });
    }
        // Chaque session vaut 2 heures
        return {
            CM: countCM * 2,
            TD: countTD * 2,
            TP: countTP * 2,
        };
    }

    async getPendingSessionsForProfessor(teacherId: string): Promise<any[]> {
        return await this.prisma.schedule.findMany({
            where: {
                teacherId,
                validate: false,
            },
        });
    }

    // Fonction pour valider plusieurs sessions à partir d'un tableau d'IDs
    async validateSessions(sessionIds: number[]): Promise<number> {
        const result = await this.prisma.schedule.updateMany({
            where: {
                id: { in: sessionIds },
            },
            data: { validate: true },
        });
        return result.count;
    }
    // Fonction pour valider plusieurs sessions à partir d'un tableau d'IDs
    async validateSessions(sessionIds: number[]): Promise<number> {
        const result = await this.prisma.schedule.updateMany({
            where: {
                id: { in: sessionIds },
            },
            data: { validate: true },
        });
        return result.count;
    }
}

