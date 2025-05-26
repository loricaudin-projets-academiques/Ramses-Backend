import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { CreateMaquetteDto } from './dto/create-maquette.dto';
import { UpdateMaquetteDto } from './dto/update-maquette.dto';

@Injectable()
export class MaquetteService {
    constructor(private prisma: PrismaService) {}

    create(createMaquetteDto: CreateMaquetteDto) {
        console.log(createMaquetteDto);
        return this.prisma.maquette.create({
            data: {
                formation: createMaquetteDto.formation,
                annee: {
                    connect: { id: createMaquetteDto.annee_id },
                },
                semestre: {
                    connect: { id: createMaquetteDto.semestre_id },
                },
            },
        });
    }

    findAll() {
        return this.prisma.maquette.findMany({
            include: {
                ressources: {
                    include: {
                        affectations: {
                            // inclure les affectations
                            include: {
                                enseignant: true, // inclure l'objet enseignant dans chaque affectation
                            },
                        },
                    },
                },
            },
        });
    }

    findOne(id: number) {
        return this.prisma.maquette.findUnique({
            where: { id },
            include: {
                ressources: true,
            },
        });
    }

    async findByFormation(formation: string) {
        return this.prisma.maquette.findMany({
            where: {
                formation: formation,
            },
        });
    }

    update(id: number, updateMaquetteDto: UpdateMaquetteDto) {
        return this.prisma.maquette.update({
            where: { id },
            data: {
                formation: updateMaquetteDto.formation,
                annee: updateMaquetteDto.annee_id
                    ? { connect: { id: updateMaquetteDto.annee_id } }
                    : undefined,
                semestre: updateMaquetteDto.semestre_id
                    ? { connect: { id: updateMaquetteDto.semestre_id } }
                    : undefined,
            },
        });
    }

    async remove(id: number) {
        await this.prisma.ressource.deleteMany({
            where: { maquetteId: id },
        });

        return this.prisma.maquette.delete({
            where: { id },
        });
    }
}
