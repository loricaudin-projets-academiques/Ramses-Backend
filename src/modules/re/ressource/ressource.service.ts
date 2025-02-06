import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateRessourceDto } from './dto/create-ressource.dto';
import { UpdateRessourceDto } from './dto/update-ressource.dto';
import { Prisma } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';


@Injectable()
export class RessourceService {
  constructor(private prisma: PrismaService) {}

  async create(createRessourceDto: CreateRessourceDto) {
    try {
      const maquette = await this.prisma.maquette.findUnique({
        where: { id: createRessourceDto.maquetteId }
      });

      if (!maquette) {
        throw new NotFoundException(`Maquette #${createRessourceDto.maquetteId} non trouvée`);
      }

      return await this.prisma.ressource.create({
        data: createRessourceDto,
        include: {
          maquette: true,
          affectations: true,
          planifications: true
        }
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new Error('Une ressource avec ce code existe déjà pour cette maquette');
      }
      throw error;
    }
  }

  async findAll(maquetteId?: number) {
    const where = maquetteId ? { maquetteId } : {};
    return await this.prisma.ressource.findMany({
      where,
      include: {
        maquette: true,
        affectations: {
          include: {
            enseignant: true
          }
        },
        planifications: true
      }
    });
  }

  async findOne(id: number) {
    const ressource = await this.prisma.ressource.findUnique({
      where: { id },
      include: {
        maquette: true,
        affectations: {
          include: {
            enseignant: true
          }
        },
        planifications: true
      }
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
          planifications: true
        }
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
        throw new NotFoundException(`Ressource #${id} non trouvée`);
      }
      throw error;
    }
  }

  async remove(id: number) {
    try {
      return await this.prisma.ressource.delete({
        where: { id }
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
        throw new NotFoundException(`Ressource #${id} non trouvée`);
      }
      throw error;
    }
  }
}
