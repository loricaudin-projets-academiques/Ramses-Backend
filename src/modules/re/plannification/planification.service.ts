import {
    Injectable,
    NotFoundException,
    BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { CreatePlanificationDto } from './dto/create-planification.dto';
import { UpdatePlanificationDto } from './dto/update-planification.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class PlanificationService {
    constructor(private prisma: PrismaService) {}

    async create(createPlanificationDto: CreatePlanificationDto) {
        try {
            // Vérifier si la ressource existe
            const ressource = await this.prisma.ressource.findUnique({
                where: { id: createPlanificationDto.ressourceId },
            });

            if (!ressource) {
                throw new BadRequestException(
                    `Ressource #${createPlanificationDto.ressourceId} non trouvée`,
                );
            }

            // Vérifier que le total des heures planifiées ne dépasse pas le total de la ressource
            const totalPlanifie = await this.getTotalHeuresPlanifiees(
                createPlanificationDto.ressourceId,
            );

            if (
                totalPlanifie.cm + createPlanificationDto.nbHeuresCM >
                    ressource.heuresCM ||
                totalPlanifie.td + createPlanificationDto.nbHeuresTD >
                    ressource.heuresTD ||
                totalPlanifie.tp + createPlanificationDto.nbHeuresTP >
                    ressource.heuresTP
            ) {
                throw new BadRequestException(
                    'Le total des heures planifiées dépasse le volume horaire de la ressource',
                );
            }

            return await this.prisma.planification.create({
                data: createPlanificationDto,
                include: {
                    ressource: true,
                },
            });
        } catch (error) {
            if (
                error instanceof Prisma.PrismaClientKnownRequestError &&
                error.code === 'P2002'
            ) {
                throw new BadRequestException(
                    'Une planification existe déjà pour cette ressource et cette semaine',
                );
            }
            throw error;
        }
    }

    private async getTotalHeuresPlanifiees(ressourceId: number) {
        const planifications = await this.prisma.planification.findMany({
            where: { ressourceId },
        });

        return planifications.reduce(
            (acc, curr) => ({
                cm: acc.cm + curr.nbHeuresCM,
                td: acc.td + curr.nbHeuresTD,
                tp: acc.tp + curr.nbHeuresTP,
            }),
            { cm: 0, td: 0, tp: 0 },
        );
    }

    async findAll(ressourceId?: number, semaine?: number) {
        const where: Prisma.PlanificationWhereInput = {};

        if (ressourceId) {
            where.ressourceId = ressourceId;
        }

        if (semaine) {
            where.semaine = semaine;
        }

        return await this.prisma.planification.findMany({
            where,
            include: {
                ressource: {
                    include: {
                        maquette: true,
                    },
                },
            },
            orderBy: {
                semaine: 'asc',
            },
        });
    }

    async findOne(id: number) {
        const planification = await this.prisma.planification.findUnique({
            where: { id },
            include: {
                ressource: {
                    include: {
                        maquette: true,
                    },
                },
            },
        });

        if (!planification) {
            throw new NotFoundException(`Planification #${id} non trouvée`);
        }

        return planification;
    }

    async update(id: number, updatePlanificationDto: UpdatePlanificationDto) {
        try {
            const planification = await this.prisma.planification.findUnique({
                where: { id },
                include: { ressource: true },
            });

            if (!planification) {
                throw new NotFoundException(`Planification #${id} non trouvée`);
            }

            // Vérifier les heures totales après mise à jour
            const totalPlanifie = await this.getTotalHeuresPlanifiees(
                planification.ressourceId,
            );
            const newCM =
                updatePlanificationDto.nbHeuresCM ?? planification.nbHeuresCM;
            const newTD =
                updatePlanificationDto.nbHeuresTD ?? planification.nbHeuresTD;
            const newTP =
                updatePlanificationDto.nbHeuresTP ?? planification.nbHeuresTP;

            if (
                totalPlanifie.cm - planification.nbHeuresCM + newCM >
                    planification.ressource.heuresCM ||
                totalPlanifie.td - planification.nbHeuresTD + newTD >
                    planification.ressource.heuresTD ||
                totalPlanifie.tp - planification.nbHeuresTP + newTP >
                    planification.ressource.heuresTP
            ) {
                throw new BadRequestException(
                    'Le total des heures planifiées dépasserait le volume horaire de la ressource',
                );
            }

            return await this.prisma.planification.update({
                where: { id },
                data: updatePlanificationDto,
                include: {
                    ressource: true,
                },
            });
        } catch (error) {
            if (
                error instanceof Prisma.PrismaClientKnownRequestError &&
                error.code === 'P2025'
            ) {
                throw new NotFoundException(`Planification #${id} non trouvée`);
            }
            throw error;
        }
    }

    async remove(id: number) {
        try {
            return await this.prisma.planification.delete({
                where: { id },
            });
        } catch (error) {
            if (
                error instanceof Prisma.PrismaClientKnownRequestError &&
                error.code === 'P2025'
            ) {
                throw new NotFoundException(`Planification #${id} non trouvée`);
            }
            throw error;
        }
    }
}
