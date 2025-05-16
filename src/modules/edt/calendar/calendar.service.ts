import { Injectable } from '@nestjs/common';
import axios from 'axios';
import { PrismaService } from 'src/prisma/prisma.service';
import * as ical from 'ical.js';
import { DateTime } from 'luxon';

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
                let start = startProp.toString();
                let end = endProp.toString();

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
                where: { groupId: group[0].id },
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

            let dateStr = referenceDate.substring(0, 10);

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
            let endOfDay = new Date(`${dateStr} 18:00:00.000`);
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
}
