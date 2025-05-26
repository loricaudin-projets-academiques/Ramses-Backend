import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateSemesterDto } from './dto/create-semester.dto';
import { UpdateSemesterDto } from './dto/update-semester.dto';

@Injectable()
export class SemesterService {
    constructor(private prisma: PrismaService) { }

    create(createSemesterDto: CreateSemesterDto) {
        return this.prisma.semesterNumber.create({
            data: createSemesterDto,
        });
    }
    create(createSemesterDto: CreateSemesterDto) {
        return this.prisma.semesterNumber.create({
            data: createSemesterDto,
        });
    }

    findAll() {
        return this.prisma.semesterNumber.findMany();
    }
    findAll() {
        return this.prisma.semesterNumber.findMany();
    }

    findOne(id: number) {
        return this.prisma.semesterNumber.findUnique({
            where: { id },
        });
    }

    async findBySemesterNumber(semesterNumber: number) {
        return this.prisma.semesterNumber.findMany({
            where: {
                semesterNumber: Number(semesterNumber),
            },
        });
    }
    findOne(id: number) {
        return this.prisma.semesterNumber.findUnique({
            where: { id },
        });
    }

    async findBySemesterNumber(semesterNumber: number) {
        return this.prisma.semesterNumber.findMany({
            where: {
                semesterNumber: Number(semesterNumber),
            },
        });
    }

    update(id: number, updateSemesterDto: UpdateSemesterDto) {
        return this.prisma.semesterNumber.update({
            where: { id },
            data: updateSemesterDto,
        });
    }
    update(id: number, updateSemesterDto: UpdateSemesterDto) {
        return this.prisma.semesterNumber.update({
            where: { id },
            data: updateSemesterDto,
        });
    }

    async remove(id: number) {
        const maquettes = await this.prisma.maquette.findMany({
            where: { semestre_id: id },
        });

        for (const maquette of maquettes) {
            await this.prisma.ressource.deleteMany({
                where: { maquetteId: maquette.id },
            });
        }

        await this.prisma.maquette.deleteMany({
            where: { semestre_id: id },
        });

    async remove(id: number) {
        const maquettes = await this.prisma.maquette.findMany({
            where: { semestre_id: id },
        });

        for (const maquette of maquettes) {
            await this.prisma.ressource.deleteMany({
                where: { maquetteId: maquette.id },
            });
        }

        await this.prisma.maquette.deleteMany({
            where: { semestre_id: id },
        });

        return this.prisma.semesterNumber.delete({
            where: { id },
        });
    }
}
