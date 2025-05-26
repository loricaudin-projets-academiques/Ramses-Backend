import { Injectable } from '@nestjs/common';
import axios from 'axios';
import { PrismaService } from '../../../prisma/prisma.service';
import * as ical from 'ical.js';
import { addDays } from 'date-fns';

@Injectable()
export class CalendarService {
    constructor(private readonly prisma: PrismaService) {}

    async fetchICSFile(url: string): Promise<any[]> {
        const { data } = await axios.get(url); // Récupère le fichier ICS
        const events = this.parseICS(data);
        return this.assignEventColors(events);
    }

    parseICS(icsData: string): any[] {
        try {
            const jcalData = ical.parse(icsData);
            const comp = new ical.Component(jcalData);
            const vevents = comp.getAllSubcomponents('vevent');
            const events: any[] = [];

            vevents.forEach((vevent) => {
                const startProp = vevent.getFirstPropertyValue('dtstart');
                const endProp = vevent.getFirstPropertyValue('dtend');

                if (!startProp || !endProp) {
                    console.warn('Événement sans dates trouvées :', vevent);
                    return;
                }
                const start = startProp.toString();
                const end = endProp.toString();

                const summary =
                    vevent.getFirstPropertyValue('summary') || 'No title';
                const location =
                    vevent.getFirstPropertyValue('location') || 'No location';
                const description =
                    vevent.getFirstPropertyValue('description') ||
                    'No description';
                const cleanDescription = this.extractDescription(description);

                events.push({
                    title: summary,
                    start: start.toString(),
                    end: end.toString(),
                    location,
                    description: cleanDescription,
                });
            });
            return events;
        } catch (error) {
            console.error('Erreur lors du parsing du fichier ICS :', error);
            return [];
        }
    }

    extractDescription(description: string): string {
        const index = description.indexOf('(');
        if (index !== -1) {
            return description.substring(0, index).trim(); // Couper la chaîne jusqu'à la première parenthèse
        }
        return description; // Si aucune parenthèse n'est trouvée, retourner la description entière
    }

    generateRandomColor(): string {
        const letters = '0123456789ABCDEF';
        let color = '#';
        for (let i = 0; i < 6; i++) {
            color += letters[Math.floor(Math.random() * 16)];
        }
        return color;
    }

    assignEventColors(events: any[]): any[] {
        const colorCache: { [title: string]: string } = {};

        return events.map((event) => {
            if (!colorCache[event.title]) {
                colorCache[event.title] = this.generateRandomColor();
            }

            return {
                ...event,
                backgroundColor: colorCache[event.title],
                borderColor: colorCache[event.title],
            };
        });
    }

    async getEventWithUser(userId: any, role: any): Promise<any[]> {
        console.log(userId);
        let events = [];
        if (role === 'TEACHER') {
            events = await this.prisma.schedule.findMany({
                where: { teacherId: userId },
                select: {
                    id: true,
                    courseName: true,
                    startTime: true,
                    endTime: true,
                    codeSchedule: true,
                    room: { select: { name: true } },
                    group: { select: { name: true } },
                    teacher: { select: { firstName: true, lastName: true } },
                },
                orderBy: { startTime: 'asc' },
            });
        } else {
            const user = await this.prisma.user.findUnique({
                where: { id: userId },
                select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    email: true,
                    role: true,
                    groupId: true,
                    demiGroupId: true,
                },
            });

            const group = await this.prisma.group.findMany({
                where: {
                    OR: [{ id: user.groupId }, { id: user.demiGroupId }],
                },
            });

            events = await this.prisma.schedule.findMany({
                where: {
                    groupId: {
                        in: group.map((item) => {
                            return item.id;
                        }),
                    },
                },
                select: {
                    id: true,
                    courseName: true,
                    startTime: true,
                    endTime: true,
                    codeSchedule: true,
                    room: { select: { name: true } },
                    group: { select: { name: true } },
                    teacher: { select: { firstName: true, lastName: true } },
                },
                orderBy: { startTime: 'asc' },
            });
        }

        return events;
    }

    async getBestRoom(time: any): Promise<any> {
        const schedules = await this.prisma.schedule.findMany({
            where: {
                startTime: {
                    gte: new Date(new Date(time).setHours(7, 59, 59, 0)), // Début de la journée
                    lt: new Date(new Date(time).setHours(18, 0, 0, 1)), // Fin de la journée
                },
            },
            select: {
                room: true,
                startTime: true,
                endTime: true,
            },
        });

        const allRooms = await this.prisma.room.findMany({
            select: {
                name: true,
            },
        });

        let freeRoomsWithTime = [];

        freeRoomsWithTime = allRooms.map((room) => {
            const roomSchedules = schedules.filter(
                (schedule) => schedule.room && schedule.room.name === room.name,
            );
            const freeTimeSlots = [];

            let referenceDate =
                roomSchedules.length > 0 ? roomSchedules[0].startTime : time;
            referenceDate = new Date(referenceDate)
                .toISOString()
                .replace('T', ' ')
                .replace('Z', '');

            const dateStr = referenceDate.substring(0, 10);

            let lastEndTime = new Date(`${dateStr} 08:00:00.000`); // Début de la journée

            roomSchedules.forEach((schedule) => {
                if (lastEndTime < schedule.startTime) {
                    freeTimeSlots.push({
                        start: new Date(lastEndTime)
                            .toISOString()
                            .replace('T', ' ')
                            .replace('Z', ''),
                        end: new Date(schedule.startTime)
                            .toISOString()
                            .replace('T', ' ')
                            .replace('Z', ''),
                    });
                }
                lastEndTime = schedule.endTime;
            });

            // Ajouter le créneau final si disponible
            const endOfDay = new Date(`${dateStr} 18:00:00.000`);
            if (lastEndTime < endOfDay) {
                freeTimeSlots.push({
                    start: new Date(lastEndTime)
                        .toISOString()
                        .replace('T', ' ')
                        .replace('Z', ''),
                    end: new Date(endOfDay)
                        .toISOString()
                        .replace('T', ' ')
                        .replace('Z', ''),
                });
            }

            return {
                room: room.name,
                freeTimeSlots,
            };
        });

        return freeRoomsWithTime;
    }

    async createScheduleModificationRequest(
        scheduleName,
        userId,
        roomName,
        startTime,
        endTime,
        type,
    ): Promise<any> {
        let modif: any;
        const room = await this.prisma.room.findMany({
            where: { name: roomName },
        });

        const schedule = await this.prisma.schedule.findMany({
            where: { courseName: scheduleName },
        });

        if (type === 'CHANGE') {
            modif = await this.prisma.scheduleModificationRequest.upsert({
                where: {
                    scheduleId: Number(schedule[0].id),
                },
                update: {
                    room: { connect: { id: Number(room[0].id) } },
                },
                create: {
                    user: { connect: { id: userId } },
                    schedule: { connect: { id: Number(schedule[0].id) } },
                    type: type,
                    startTime: new Date(startTime),
                    endTime: new Date(endTime),
                    room: { connect: { id: Number(room[0].id) } },
                },
            });
        } else if (type === 'MOVE') {
            modif = await this.prisma.scheduleModificationRequest.upsert({
                where: {
                    scheduleId: Number(schedule[0].id),
                },
                update: {
                    startTime: new Date(startTime),
                    endTime: new Date(endTime),
                    room: { connect: { id: Number(room[0].id) } },
                },
                create: {
                    user: { connect: { id: userId } },
                    schedule: { connect: { id: Number(schedule[0].id) } },
                    type: type,
                    startTime: new Date(startTime),
                    endTime: new Date(endTime),
                    room: { connect: { id: Number(room[0].id) } },
                },
            });
        }

        return modif;
    }

    //#region New

    async getDisponibility(
        scheduleId: number,
        startDate: Date,
        endDate: Date,
    ): Promise<disponibility[]> {
        const start = new Date(startDate);
        start.setUTCHours(0, 0, 1, 0);
        const end = new Date(endDate);
        end.setUTCHours(23, 59, 0, 0);

        const schedule = await this.prisma.schedule.findFirst({
            where: { id: parseInt(scheduleId.toString()) },
            select: { teacherId: true, groupId: true },
        });

        if (!schedule) {
            throw new Error('Schedule not found');
        }

        const whereClause: any = {
            startTime: { gte: start, lte: end },
            OR: [{ groupId: { equals: schedule.groupId } }],
        };

        if (schedule.teacherId) {
            whereClause.OR.push({ teacherId: { equals: schedule.teacherId } });
        }

        const listSchedule = await this.prisma.schedule.findMany({
            where: whereClause,
            select: {
                id: true,
                courseName: true,
                startTime: true,
                endTime: true,
                codeSchedule: true,
                room: { select: { name: true } },
                group: { select: { name: true } },
                teacher: { select: { firstName: true, lastName: true } },
            },
            orderBy: { startTime: 'asc' },
        });

        //initialisation des disponibility à une liste pleine
        let listdisponibility: disponibility[] =
            this.initialiseDisponibility(startDate);

        listSchedule.forEach((element) => {
            listdisponibility.some((dispo, index) => {
                if (
                    element.startTime.toString() === dispo.startTime.toString()
                ) {
                    listdisponibility = this.DeleteCrossinSchedule(
                        index,
                        listdisponibility,
                    );
                    return true;
                }

                return false;
            });
        });

        //recupérer les salle libres
        // return await this.getAvailableRooms(listdisponibility)
        return listdisponibility;
    }

    private initialiseDisponibility(startTime: Date): disponibility[] {
        const listdisponibility: disponibility[] = [];

        for (let i = 0; i < 5; i++) {
            const baseDate: Date = addDays(startTime, i);

            for (let y = 0; y < 4; y++) {
                // Créez une NOUVELLE copie des dates pour chaque créneau
                const sDate = new Date(baseDate); // Copie de baseDate
                const eDate = new Date(baseDate);

                // Appliquez les heures initiales
                sDate.setHours(8 + 2 * y, 0, 0);
                eDate.setHours(10 + 2 * y, 0, 0);

                if (y >= 2) {
                    //ajout du cours de 13h30 ou 15h30
                    const sDate1 = new Date(sDate);
                    const eDate1 = new Date(eDate);
                    sDate1.setHours(sDate1.getHours() + 1, 30);
                    eDate1.setHours(eDate1.getHours() + 1, 30);
                    const cours1: disponibility = {
                        startTime: sDate1,
                        endTime: eDate1,
                    };
                    listdisponibility.push(cours1);

                    sDate.setHours(sDate.getHours() + 2, 0);
                    eDate.setHours(eDate.getHours() + 2, 0);
                }

                // Ajout de l'objet à la liste
                const cours: disponibility = {
                    startTime: sDate,
                    endTime: eDate,
                };

                // console.log(cours);
                listdisponibility.push(cours);
            }
        }

        return listdisponibility;
    }

    private DeleteCrossinSchedule(
        index: number,
        list: disponibility[],
    ): disponibility[] {
        const start: Date = list[index].startTime;
        const end: Date = list[index].endTime;

        //si pas le 1er element et croisement avec l'horraire précedent
        if (
            index > 0 &&
            start > list[index - 1].startTime &&
            start < list[index - 1].endTime
        ) {
            //suppression
            list.splice(index - 1, 1);
            index -= 1;
        }

        //tester le suivant
        if (
            index < list.length - 1 &&
            end > list[index + 1].startTime &&
            end < list[index + 1].endTime
        ) {
            list.splice(index + 1, 1);
        }
        list.splice(index, 1);
        return list;
    }

    //#endregion
}
export interface disponibility {
    startTime: Date;
    endTime: Date;
    // room: Room[]
}
