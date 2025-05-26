import {
    Injectable,
    NotFoundException,
    BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { CreateAffectationDto } from './dot/create-affectation.dto';
import { UpdateAffectationDto } from './dot/update-affection.dto';
import { Prisma, Role } from '@prisma/client';

@Injectable()
export class AffectationService {
    constructor(private prisma: PrismaService) {}

    async create(createAffectationDto: CreateAffectationDto) {
        try {
            // Vérifier si l'enseignant existe
            const enseignant = await this.prisma.user.findUnique({
                where: { id: createAffectationDto.enseignantId },
            });

            // if (!enseignant || enseignant.role !== Role.TEACHER) {
            //   throw new BadRequestException(`Enseignant #${createAffectationDto.enseignantId} non trouvé ou n'est pas un professeur`);
            // }
            // TODO : eliott

            // Vérifier si la ressource existe
            const ressource = await this.prisma.ressource.findUnique({
                where: { id: createAffectationDto.ressourceId },
            });

            if (!ressource) {
                throw new BadRequestException(
                    `Ressource #${createAffectationDto.ressourceId} non trouvée`,
                );
            }

            return await this.prisma.affectation.create({
                data: createAffectationDto,
                include: {
                    enseignant: true,
                    ressource: true,
                },
            });
        } catch (error) {
            if (
                error instanceof Prisma.PrismaClientKnownRequestError &&
                error.code === 'P2002'
            ) {
                throw new BadRequestException('Cette affectation existe déjà');
            }
            throw error;
        }
    }

    async findAll(enseignantId?: string, ressourceId?: number) {
        const where: Prisma.AffectationWhereInput = {};

        if (enseignantId) {
            where.enseignantId = enseignantId;
        }

        if (ressourceId) {
            where.ressourceId = ressourceId;
        }

        return await this.prisma.affectation.findMany({
            where,
            include: {
                enseignant: true,
                ressource: {
                    include: {
                        maquette: true,
                    },
                },
            },
        });
    }

    async findOne(id: number) {
        const affectation = await this.prisma.affectation.findUnique({
            where: { id },
            include: {
                enseignant: true,
                ressource: {
                    include: {
                        maquette: true,
                    },
                },
            },
        });

        if (!affectation) {
            throw new NotFoundException(`Affectation #${id} non trouvée`);
        }

        return affectation;
    }

    async update(id: number, updateAffectationDto: UpdateAffectationDto) {
        try {
            return await this.prisma.affectation.update({
                where: { id },
                data: updateAffectationDto,
                include: {
                    enseignant: true,
                    ressource: true,
                },
            });
        } catch (error) {
            if (
                error instanceof Prisma.PrismaClientKnownRequestError &&
                error.code === 'P2025'
            ) {
                throw new NotFoundException(`Affectation #${id} non trouvée`);
            }
            throw error;
        }
    }

    async remove(id: number) {
        try {
            return await this.prisma.affectation.delete({
                where: { id },
            });
        } catch (error) {
            if (
                error instanceof Prisma.PrismaClientKnownRequestError &&
                error.code === 'P2025'
            ) {
                throw new NotFoundException(`Affectation #${id} non trouvée`);
            }
            throw error;
        }
    }
}
