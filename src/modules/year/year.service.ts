import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateYearDto } from './dto/create-year.dto';
import { UpdateYearDto } from './dto/update-year.dto';

@Injectable()
export class YearService {
    constructor(private prisma: PrismaService) {}

    create(createYearDto: CreateYearDto) {
        return this.prisma.years.create({
            data: createYearDto,
        });
    }

    findAll() {
        return this.prisma.years.findMany();
    }

    findOne(id: number) {
        return this.prisma.years.findUnique({
            where: { id },
        });
    }

    async findByStartYear(startYear: Date) {
        return this.prisma.years.findMany({
            where: {
                startYear: {
                    gte: new Date(startYear), // début de l'année
                    lt: new Date(
                        new Date(startYear).getTime() + 24 * 60 * 60 * 1000,
                    ), // fin de l'année
                },
            },
        });
    }

    update(id: number, updateYearDto: UpdateYearDto) {
        return this.prisma.years.update({
            where: { id },
            data: updateYearDto,
        });
    }

    async remove(id: number) {
        await this.prisma.maquette.deleteMany({
            where: {
                annee_id: id,
            },
        });

        return this.prisma.years.delete({
            where: { id },
        });
    }
}
