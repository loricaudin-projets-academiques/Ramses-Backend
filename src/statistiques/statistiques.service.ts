import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class StatistiquesService {
    constructor(private prisma: PrismaService) {}
    
    async getProfessorhoursSession(teacherId: number): Promise<number> {
        const sessions = await this.prisma.schedule.findMany({
            where: {
                teacherId,
            },
        });

        const numberOfCourses = sessions.length;
        const totalHours = numberOfCourses * 2; // Chaque cours = 2h

        return totalHours;
    }

    async getProfessorSessionsClasses(
        teacherId: number,
    ): Promise<{ title: string; hours: number }[]> {
        const sessions = await this.prisma.schedule.findMany({
            where: { teacherId },
        });

        // Grouper par les deux premiers mots du titre
        const grouped = sessions.reduce(
            (acc, session) => {
                const key = session.courseName.split(' ').slice(0, 2).join(' ');
                if (!acc[key]) {
                    acc[key] = 0;
                }
                acc[key] += 2; 
                return acc;
            },
            {} as Record<string, number>,
        );

        const result = Object.entries(grouped).map(([title, hours]) => ({
            title,
            hours,
        }));

        return result;
    }

    async getGroupedByGroupId(
        teacherId: number,
    ): Promise<{ groupId: number; hours: number }[]> {
        const sessions = await this.prisma.schedule.findMany({
            where: { teacherId },
            select: {
                groupId: true,
            },
        });

        const grouped = sessions.reduce(
            (acc, session) => {
                const key = session.groupId;
                if (!acc[key]) {
                    acc[key] = 0;
                }
                acc[key] += 2;
                return acc;
            },
            {} as Record<number, number>,
        );

        const result = Object.entries(grouped).map(([groupId, hours]) => ({
            groupId: Number(groupId),
            hours,
        }));

        return result;
    }

    async getAbsenceProfessor(userId: number): Promise<number> {
        const sessions = await this.prisma.absence.findMany({
            where: { userId },
        });
        
        const numberOfCourses = sessions.length;
        const totalHours = numberOfCourses * 2;

        return totalHours;
        }
}

