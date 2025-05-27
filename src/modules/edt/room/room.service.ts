import { Injectable } from '@nestjs/common';
import { RoomType, Schedule } from '@prisma/client';
import { PrismaService } from '../../../prisma/prisma.service';

@Injectable()
export class RoomService {
    constructor(private readonly prisma: PrismaService) {}

    hoursByDay: { [key: string]: { occupied: number; free: number } } = {};
    hoursByWeek: { [key: string]: { occupied: number; free: number } } = {};
    hoursByMonth: { [key: string]: { occupied: number; free: number } } = {};
    hoursByYear: { occupied: number; free: number } = { occupied: 0, free: 0 };
    events: Schedule[] = [];
    hoursPerDay: number = 8;

    async getRooms() {
        const room = (await this.prisma.room.findMany()) as any;

        if (room !== null) {
            return room;
        }
    }

    async getRoom(resourceId: number) {
        const room = await this.prisma.room.findUnique({
            where: {
                resourceId: Number(resourceId),
            },
        });

        if (room !== null) {
            return room;
        }

        return null;
    }

    async makeStats(resourceid: number) {
        const room = await this.getRoom(resourceid); // Wait for the room to be fetched
        await this.calculateRoomUsage(room.id); // Wait for the room usage calculation to finish

        return {
            week: this.hoursByWeek,
            month: this.hoursByMonth,
            year: this.hoursByYear,
            events: this.events,
        };
    }

    async calculateRoomUsage(roomId: number) {
        this.hoursByDay = {};
        this.hoursByWeek = {};
        this.hoursByMonth = {};
        this.hoursByYear = { occupied: 0, free: 0 };
        this.events = await this.prisma.schedule.findMany({
            where: {
                roomId: roomId,
            },
            include: {
                teacher: true, // Récupère les infos du prof
                room: true, // Récupère les infos de la salle
                group: true, // Récupère les infos du groupe
            },
            orderBy: {
                startTime: 'asc',
            },
        });
        this.events.forEach((event: any) => {
            const start = new Date(event.startTime);
            const end = new Date(event.endTime);
            const duration =
                (end.getTime() - start.getTime()) / (1000 * 60 * 60);

            const dayKey = start.toISOString().split(' ')[0];
            if (!this.hoursByDay[dayKey]) {
                this.hoursByDay[dayKey] = {
                    occupied: 0,
                    free: this.hoursPerDay,
                };
            }
            this.hoursByDay[dayKey].occupied += duration;
            this.hoursByDay[dayKey].free -= duration;
        });

        this.calculateFreeTime();
    }

    calculateFreeTime() {
        Object.keys(this.hoursByDay).forEach((dayKey) => {
            const day = this.hoursByDay[dayKey];
            const startDate = new Date(dayKey);
            const monthKey = `${startDate.getFullYear()}-${startDate.getMonth() + 1}`;
            const weekKey = `${startDate.getFullYear()}-W${this.getWeekNumber(startDate)}`;

            if (!this.hoursByMonth[monthKey]) {
                this.hoursByMonth[monthKey] = { occupied: 0, free: 0 };
            }
            this.hoursByMonth[monthKey].occupied += day.occupied;
            this.hoursByMonth[monthKey].free += day.free;

            if (!this.hoursByWeek[weekKey]) {
                this.hoursByWeek[weekKey] = { occupied: 0, free: 0 };
            }
            this.hoursByWeek[weekKey].occupied += day.occupied;
            this.hoursByWeek[weekKey].free += day.free;

            this.hoursByYear.occupied += day.occupied;
            this.hoursByYear.free += day.free;
        });

        Object.keys(this.hoursByWeek).forEach((weekKey) => {
            const totalOccupied = this.hoursByWeek[weekKey].occupied;
            const totalFree = this.hoursByWeek[weekKey].free;

            const missingHours = 40 - (totalOccupied + totalFree);

            if (missingHours > 0) {
                this.hoursByWeek[weekKey].free += missingHours;
                this.hoursByYear.free += missingHours;
            }
        });

        Object.keys(this.hoursByMonth).forEach((monthKey) => {
            const days = this.getWeekdayCountInMonth(monthKey);
            const missingHours =
                days * 8 -
                (this.hoursByMonth[monthKey].occupied +
                    this.hoursByMonth[monthKey].free);

            if (missingHours > 0) {
                this.hoursByMonth[monthKey].free += missingHours;
            }
        });
    }

    getWeekdayCountInMonth(monthKey: string): number {
        const [year, month] = monthKey.split('-').map(Number);
        const startOfMonth = new Date(year, month - 1, 1);
        const endOfMonth = new Date(year, month, 0);
        const daysInMonth = endOfMonth.getDate();

        let weekdayCount = 0;

        // Parcours de tous les jours du mois
        for (let day = 1; day <= daysInMonth; day++) {
            const currentDate = new Date(year, month - 1, day);
            const dayOfWeek = currentDate.getDay();

            if (dayOfWeek !== 0 && dayOfWeek !== 6) {
                weekdayCount++;
            }
        }

        return weekdayCount;
    }

    getWeekNumber(date: Date): number {
        const startOfYear = new Date(date.getFullYear(), 0, 1);
        const days = Math.floor(
            (date.getTime() - startOfYear.getTime()) / (1000 * 60 * 60 * 24),
        );
        return Math.ceil((days + startOfYear.getDay() + 1) / 7);
    }

    getMonthKeys(): string[] {
        return Object.keys(this.hoursByMonth).sort((a, b) => {
            const [yearA, monthA] = a.split('-').map(Number);
            const [yearB, monthB] = b.split('-').map(Number);

            if (yearA === yearB) {
                return monthA - monthB;
            }
            return yearA - yearB;
        });
    }

    getWeekKeys(): string[] {
        return Object.keys(this.hoursByWeek).sort((a, b) => {
            const [yearA, weekA] = a.split('-W');
            const [yearB, weekB] = b.split('-W');

            if (yearA === yearB) {
                return parseInt(weekA, 10) - parseInt(weekB, 10);
            }
            return parseInt(yearA, 10) - parseInt(yearB, 10);
        });
    }

    public async getAvailableRoom(start: Date, end: Date, type?: RoomType) {
        const availableRooms = await this.prisma.room.findMany({
            where: {
                NOT: {
                    Schedule: {
                        some: {
                            startTime: { gte: start, lte: end },
                        },
                    },
                },
                type: type,
            },
        });
        return availableRooms;
    }
}
