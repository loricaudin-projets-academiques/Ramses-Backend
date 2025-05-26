import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { UpdateAvailabilityDto } from './dto/update-availability.dto';
import { Prisma } from '@prisma/client';
import { CreateAvailability } from './dto/availability';
import { error } from 'console';

@Injectable()
export class AvailabilityService {
    constructor(private prisma: PrismaService) {}

    // **Créer une disponibilité**
    async createAvailability(data: CreateAvailability) {
        // Vérification préalable : l'utilisateur doit exister
        const user = await this.prisma.user.findUnique({
            where: { id: data.userId },
        });
        if (!user)
            throw new NotFoundException(
                `User with ID ${data.userId} not found`,
            );

        // Création de la disponibilité
        return this.prisma.availability.createMany({
            data: data.availability as Prisma.AvailabilityUncheckedCreateInput[], // Utilisation de `Unchecked` si des relations ne sont pas strictement vérifiées
        });
    }

    // **Récupérer toutes les disponibilités**
    async getAllAvailabilities(includeArchived: boolean = false) {
        return this.prisma.availability.findMany({
            where: includeArchived ? {} : { availabilityLevel: { not: 'LOW' } },
            include: {
                user: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        email: true,
                        casId: true,
                    },
                },
            },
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
    async getAvailabilityByTeacher(userId: string) {
        // Vérification préalable : l'utilisateur doit exister
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });
        if (!user)
            throw new NotFoundException(`User with ID ${userId} not found`);

        return this.prisma.availability.findMany({
            where: { userId },
            include: {
                user: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        email: true,
                        casId: true,
                    },
                },
            },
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

    async saveManyAvailability(userId: string, data: UpdateAvailabilityDto[]) {
        const user = await this.prisma.user.findUnique({
            where: {
                id: userId,
            },
        });
        if (user) {
            try {
                data.forEach(async (item) => {
                    if (item.id) {
                        await this.prisma.availability.upsert({
                            where: {
                                id: item.id,
                            },
                            update: {
                                userId: user.id,
                                ...(item as Prisma.AvailabilityUncheckedUpdateInput),
                            },
                            create: {
                                userId: user.id,
                                ...(item as Prisma.AvailabilityUncheckedCreateInput),
                            },
                        });
                    } else {
                        await this.prisma.availability.create({
                            data: {
                                userId: user.id,
                                ...(item as Prisma.AvailabilityUncheckedCreateInput),
                            },
                        });
                    }
                });
            } catch (e) {
                console.log('error ' + e);
                throw new error('error during save availability');
            }
        } else {
            throw new NotFoundException('User not found');
        }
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
