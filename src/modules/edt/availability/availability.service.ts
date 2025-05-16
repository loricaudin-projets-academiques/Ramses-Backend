import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateAvailabilityDto } from './dto/create-availability.dto';
import { UpdateAvailabilityDto } from './dto/update-availability.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class AvailabilityService {
    constructor(private prisma: PrismaService) {}

    // **Créer une disponibilité**
    async createAvailability(data: CreateAvailabilityDto) {
        // Vérification préalable : l'utilisateur doit exister
        const user = await this.prisma.user.findUnique({
            where: { id: data.userId },
        });
        if (!user)
            throw new NotFoundException(
                `User with ID ${data.userId} not found`,
            );

        // Création de la disponibilité
        return this.prisma.availability.create({
            data: {
                ...data,
            } as Prisma.AvailabilityUncheckedCreateInput, // Utilisation de `Unchecked` si des relations ne sont pas strictement vérifiées
        });
    }

    // **Récupérer toutes les disponibilités**
    async getAllAvailabilities(includeArchived: boolean = false) {
        return this.prisma.availability.findMany({
            where: includeArchived ? {} : { availabilityLevel: { not: 'LOW' } },
            include: { user: true },
        });
    }

    // **Récupérer une disponibilité par ID**
    async getAvailabilityById(id: number) {
        const availability = await this.prisma.availability.findUnique({
            where: { id },
            include: { user: true },
        });
        if (!availability)
            throw new NotFoundException('Availability not found');
        return availability;
    }

    // **Récupérer les disponibilités par professeur**
    async getAvailabilitiesByTeacher(userId: string) {
        // Vérification préalable : l'utilisateur doit exister
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });
        if (!user)
            throw new NotFoundException(`User with ID ${userId} not found`);

        return this.prisma.availability.findMany({
            where: { userId },
            include: { user: true },
        });
    }

    // **Mettre à jour une disponibilité**
    async updateAvailability(id: number, data: UpdateAvailabilityDto) {
        // Vérifier si la disponibilité existe
        const availability = await this.prisma.availability.findUnique({
            where: { id },
        });
        if (!availability)
            throw new NotFoundException('Availability not found');

        return this.prisma.availability.update({
            where: { id },
            data: {
                ...data,
            } as Prisma.AvailabilityUncheckedUpdateInput, // Utilisation d'`Unchecked` pour éviter les erreurs de contraintes inutiles
        });
    }

    // **Archiver une disponibilité**
    async archiveAvailability(id: number) {
        // Vérifier si la disponibilité existe
        const availability = await this.prisma.availability.findUnique({
            where: { id },
        });
        if (!availability)
            throw new NotFoundException('Availability not found');

        // Mettre la disponibilité en état "LOW" (similaire à l'archivage dans ce contexte)
        return this.prisma.availability.update({
            where: { id },
            data: { availabilityLevel: 'LOW' },
        });
    }
}
