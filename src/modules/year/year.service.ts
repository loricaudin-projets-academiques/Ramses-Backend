import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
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

  update(id: number, updateYearDto: UpdateYearDto) {
    return this.prisma.years.update({
      where: { id },
      data: updateYearDto,
    });
  }

  remove(id: number) {
    return this.prisma.years.delete({
      where: { id },
    });
  }
}
