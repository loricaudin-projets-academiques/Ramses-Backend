import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Absence } from '@prisma/client';
import { AbsenceStatus } from '@prisma/client';
import { AbsenceStats } from './absence.interface';

@Injectable()
export class AbsenceService {
    constructor(private prisma: PrismaService) {}

    async createAbsence(absence: Omit<Absence, 'id'>): Promise<Absence> {
        try {
            return await this.prisma.absence.create({ data: absence });
        } catch (error) {
            console.error("Erreur lors de la création d'une absence :", error);
            throw new Error("Impossible de créer l'absence.");
        }
    }

    async getAllAbsences(): Promise<Absence[]> {
        return this.prisma.absence.findMany({
            orderBy: { dateDebut: 'desc' },
            include: { user: true },
        });
    }

    async getAbsenceById(id: number): Promise<Absence> {
        return this.prisma.absence.findUnique({
            where: { id },
            include: { user: true },
        });
    }

    async getAbsencesByUserId(userId: string): Promise<Absence[]> {
        return this.prisma.absence.findMany({
            where: { userId },
            orderBy: { dateDebut: 'desc' },
            include: { user: true },
        });
    }

    async updateAbsence(
        id: number,
        absence: Partial<Absence>,
    ): Promise<Absence> {
        return this.prisma.absence.update({
            where: { id },
            data: {
                // Ne pas envoyer l'ID dans data car il n'est pas modifiable.
                userId: absence.userId,
                dateDebut: new Date(absence.dateDebut), // Conversion en Date
                dateFin: new Date(absence.dateFin), // Conversion en Date
                justification: absence.justification,
                status: absence.status,
                justificationURL: absence.justificationURL,
            },
            include: { user: true },
        });
    }

    async updateAbsenceStatus(
        id: number,
        status: AbsenceStatus,
    ): Promise<Absence> {
        return this.prisma.absence.update({
            where: { id },
            data: { status },
            include: { user: true },
        });
    }

    async updateAbsenceJustification(
        id: number,
        justificationURL: string,
    ): Promise<Absence> {
        return this.prisma.absence.update({
            where: { id },
            data: { justificationURL },
            include: { user: true },
        });
    }

    async deleteAbsence(id: number): Promise<Absence> {
        return this.prisma.absence.delete({
            where: { id },
            include: { user: true },
        });
    }

    async getAbsenceStats(): Promise<AbsenceStats> {
        const [totalAbsences, justifiedAbsences, unjustifiedAbsences] =
            await Promise.all([
                this.prisma.absence.count(),
                this.prisma.absence.count({ where: { status: 'JUSTIFIED' } }),
                this.prisma.absence.count({ where: { status: 'UNJUSTIFIED' } }),
            ]);

        return {
            totalAbsences,
            justifiedAbsences,
            unjustifiedAbsences,
            pendingAbsences:
                totalAbsences - justifiedAbsences - unjustifiedAbsences,
        };
    }
}
