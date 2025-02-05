import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class CoursService {
  constructor(private readonly prisma: PrismaService) {}

  // Créer un cours
  async create(data: { nom: string; type: string; maquetteId: number }) {
    return this.prisma.cours.create({
      data,
    });
  }

  // Récupérer tous les cours
  async findAll() {
    return this.prisma.cours.findMany({
      include: {
        maquette: true, // Inclut les informations de la maquette
        Horaire: true,  // Inclut les horaires liés au cours
        Affectation: true,
         // Inclut les affectations liées au cours
      },
    });
  }

  // Récupérer un cours par ID
  async findOne(id: number) {
    const cours = await this.prisma.cours.findUnique({
      where: { id },
      include: {
        maquette: true,
        Horaire: true,
        Affectation: true,
      },
    });
    if (!cours) {
      throw new NotFoundException(`Cours avec l'ID ${id} non trouvé`);
    }
    return cours;
  }

  // Mettre à jour un cours
  async update(id: number, data: { nom?: string; type?: string }) {
    const cours = await this.prisma.cours.findUnique({ where: { id } });
    if (!cours) {
      throw new NotFoundException(`Cours avec l'ID ${id} non trouvé`);
    }
    return this.prisma.cours.update({
      where: { id },
      data,
    });
  }

  // Supprimer un cours
  async remove(id: number) {
    const cours = await this.prisma.cours.findUnique({ where: { id } });
    if (!cours) {
      throw new NotFoundException(`Cours avec l'ID ${id} non trouvé`);
    }
    return this.prisma.cours.delete({
      where: { id },
    });
  }
}
