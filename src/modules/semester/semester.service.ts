import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateSemesterDto } from './dto/create-semester.dto';
import { UpdateSemesterDto } from './dto/update-semester.dto';

@Injectable()
export class SemesterService {
    constructor(private prisma: PrismaService) {}

    create(createSemesterDto: CreateSemesterDto) {
        return this.prisma.semesterNumber.create({
            data: createSemesterDto,
        });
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

    update(id: number, updateSemesterDto: UpdateSemesterDto) {
        return this.prisma.semesterNumber.update({
            where: { id },
            data: updateSemesterDto,
        });
    }

    remove(id: number) {
        return this.prisma.semesterNumber.delete({
            where: { id },
        });
    }
}
