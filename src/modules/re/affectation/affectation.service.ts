import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class AffectationService {
  constructor(private readonly prisma: PrismaService) {}

  // Créer une affectation
  async create(data: { enseignantId: number; coursId: number; heures: number }) {
    return this.prisma.affectation.create({
      data,
      include: {
        enseignant: true,
        cours: true,
      },
    });
  }

  // Récupérer une affectation par ID
  async findOne(id: number) {
    return this.prisma.affectation.findUnique({
      where: { id },
      include: {
        enseignant: true,
        cours: true,
      },
    });
  }

  // Récupérer toutes les affectations
  async findAll() {
    return this.prisma.affectation.findMany({
      include: {
        enseignant: true,
        cours: true,
      },
    });
  }

  // Mettre à jour une affectation
  async update(id: number, data: { heures?: number }) {
    return this.prisma.affectation.update({
      where: { id },
      data,
      include: {
        enseignant: true,
        cours: true,
      },
    });
  }

  // Supprimer une affectation
  async remove(id: number) {
    return this.prisma.affectation.delete({
      where: { id },
    });
  }

  async getValidAffectationsByEnseignant(enseignantId: number) {
    return this.prisma.affectation.findMany({
      where: {
        enseignantId,
        valide: true,
      },
      include: {
        cours: true, // pour récupérer les infos du cours
      },
    });
  }

  // Mettre à jour le champ "valide" d'une affectation
  async updateAffectationValide(id: number, valide: boolean) {
    return this.prisma.affectation.update({
      where: { id },
      data: { valide },
      include: {
        cours: true,
      },
    });
  }
}
