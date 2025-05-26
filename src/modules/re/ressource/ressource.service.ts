import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateRessourceDto } from './dto/create-ressource.dto';
import { UpdateRessourceDto } from './dto/update-ressource.dto';
import { PrismaService } from '../../../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class RessourceService {
    constructor(private prisma: PrismaService) {}

    async create(createRessourceDto: CreateRessourceDto) {
        const {
            code,
            nom,
            description,
            heuresCM,
            heuresTD,
            heuresTP,
            maquetteId,
            teacherId,
        } = createRessourceDto;

        // Vérifier que la maquette existe
        const maquette = await this.prisma.maquette.findUnique({
            where: { id: maquetteId },
        });

        if (!maquette) {
            throw new NotFoundException(`Maquette #${maquetteId} non trouvée`);
        }

        // Création de la ressource
        return this.prisma.ressource.create({
            data: {
                code,
                nom,
                description,
                heuresCM,
                heuresTD,
                heuresTP,
                maquette: {
                    connect: { id: maquetteId },
                },
                ...(teacherId && {
                    teacher: {
                        connect: { id: teacherId },
                    },
                }),
            },
            include: {
                maquette: true,
                affectations: true,
                planifications: true,
                teacher: true,
            },
        });
    }

    async findAll(maquetteId?: number) {
        const where = maquetteId ? { maquetteId } : {};
        return await this.prisma.ressource.findMany({
            where,
            include: {
                maquette: true,
                teacher: true,
                affectations: {
                    include: {
                        enseignant: true,
                    },
                },
                planifications: true,
            },
        });
    }

    async findOne(id: number) {
        const ressource = await this.prisma.ressource.findUnique({
            where: { id },
            include: {
                maquette: true,
                teacher: true,
                affectations: {
                    include: {
                        enseignant: true,
                    },
                },
                planifications: true,
            },
        });

        if (!ressource) {
            throw new NotFoundException(`Ressource #${id} non trouvée`);
        }

        return ressource;
    }

    async update(id: number, updateRessourceDto: UpdateRessourceDto) {
        try {
            return await this.prisma.ressource.update({
                where: { id },
                data: updateRessourceDto,
                include: {
                    maquette: true,
                    affectations: true,
                    planifications: true,
                    teacher: true,
                },
            });
        } catch (error) {
            if (error.code === 'P2025') {
                throw new NotFoundException(`Ressource #${id} non trouvée`);
            }
            throw error;
        }
    }

    async remove(id: number) {
        try {
            return await this.prisma.ressource.delete({
                where: { id },
            });
        } catch (error) {
            if (error.code === 'P2025') {
                throw new NotFoundException(`Ressource #${id} non trouvée`);
            }
            throw error;
        }
    }
    async getResourcesByTeacher(teacherId: string) {
        return await this.prisma.ressource.findMany({
            where: {
                teacherId: teacherId, // Filtre sur le champ teacherId directement
            },
            include: {
                maquette: true,
                teacher: true, // Inclut la relation teacher pour pouvoir afficher ses informations (firstName, lastName, etc.)
                affectations: {
                    include: {
                        enseignant: true,
                    },
                },
                planifications: true,
            },
        });
    }
}
