import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class MaquetteService {
  constructor(private readonly prisma: PrismaService) {}

  // Créer une maquette
  async create(data: { annee: number; formation: string }) {
    return this.prisma.maquette.create({
      data,
    });
  }

  // Récupérer toutes les maquettes
  async findAll() {
    return this.prisma.maquette.findMany({
      include: {
        cours: true, // Inclut les cours associés à la maquette
      },
    });
  }

  // Récupérer une maquette par ID
  async findOne(id: number) {
    const maquette = await this.prisma.maquette.findUnique({
      where: { id },
      include: {
        cours: true,
      },
    });
    if (!maquette) {
      throw new NotFoundException(`Maquette avec l'ID ${id} non trouvée`);
    }
    return maquette;
  }

  // Mettre à jour une maquette
  async update(id: number, data: { annee?: number; formation?: string }) {
    const maquette = await this.prisma.maquette.findUnique({ where: { id } });
    if (!maquette) {
      throw new NotFoundException(`Maquette avec l'ID ${id} non trouvée`);
    }
    return this.prisma.maquette.update({
      where: { id },
      data,
    });
  }

  // Mettre à jour l'année d'une maquette
  async updateYear(id: number, nouvelleAnnee: number) {
    return this.prisma.maquette.update({
      where: { id },
      data: { annee: nouvelleAnnee },
    });
  } 

  // Supprimer une maquette
  async remove(id: number) {
    const maquette = await this.prisma.maquette.findUnique({ where: { id } });
    if (!maquette) {
      throw new NotFoundException(`Maquette avec l'ID ${id} non trouvée`);
    }
    return this.prisma.maquette.delete({
      where: { id },
    });
  }
}
