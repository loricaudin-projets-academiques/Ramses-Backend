import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateMaquetteDto } from './dto/create-maquette.dto';
import { UpdateMaquetteDto } from './dto/update-maquette.dto';


@Injectable()
export class MaquetteService {
  constructor(private prisma: PrismaService) {}

  create(createMaquetteDto: CreateMaquetteDto) {
    return this.prisma.maquette.create({
      data: createMaquetteDto,
    });
  }

  findAll() {
    return this.prisma.maquette.findMany({
      include: {
        ressources: {
          include: {
            affectations: {  // inclure les affectations
              include: {
                enseignant: true,  // inclure l'objet enseignant dans chaque affectation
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

  update(id: number, updateMaquetteDto: UpdateMaquetteDto) {
    return this.prisma.maquette.update({
      where: { id },
      data: updateMaquetteDto,
    });
  }

  remove(id: number) {
    return this.prisma.maquette.delete({
      where: { id },
    });
  }
}
