import { Injectable } from '@nestjs/common';
import { UpdateEnseignantDto } from './update-enseignant.dto';
import { CreateEnseignantDto } from './create-enseignant.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class EnseignantService {
  constructor(private prisma: PrismaService) {}

  // Création d'un enseignant avec compétences et disponibilités
  async create(data: CreateEnseignantDto) {
    const { disponibilites, competences, ...enseignantData } = data;

    return this.prisma.enseignant.create({
      data: {
        ...enseignantData,
        // Création des disponibilités liées
        disponibilites: {
          create: disponibilites.map((disponibilite) => ({
            jour: disponibilite.jour,
            debut: disponibilite.debut,
            fin: disponibilite.fin,
          })),
        },
        // Création des compétences liées
        competences: {
          create: competences.map((nom) => ({ nom })),
        },
      },
      include: { disponibilites: true, competences: true, horaires : true, affectations : true },
    });
  }

  // Récupérer un enseignant avec compétences et disponibilités
  async findOne(id: number | string) {
    return this.prisma.enseignant.findUnique({
      where: { id: typeof id === 'string' ? parseInt(id, 10) : id, },
      include: { disponibilites: true, competences: true },
    });
  }

  // Récupérer tous les enseignants
  async findAll() {
    return this.prisma.enseignant.findMany({
      include: { disponibilites: true, competences: true, horaires : true, affectations : true },
    });
  }

  // Mise à jour d'un enseignant
  async update(id: number, data: UpdateEnseignantDto) {
    const { disponibilites, competences, ...enseignantData } = data;

    return this.prisma.enseignant.update({
      where: { id },
      data: {
        ...enseignantData,
        // Gestion des disponibilités liées
        disponibilites: disponibilites
          ? {
              deleteMany: {}, // Supprime les disponibilités existantes
              create: disponibilites.map((disponibilite) => ({
                jour: disponibilite.jour,
                debut: disponibilite.debut,
                fin: disponibilite.fin,
              })),
            }
          : undefined,
        // Gestion des compétences liées
        competences: competences
          ? {
              connectOrCreate: competences.map((nom) => ({
                where: { nom },
                create: { nom },
              })),
            }
          : undefined,
      },
      include: { disponibilites: true, competences: true },
    });
  }

  // Suppression d'un enseignant
  async remove(id: number) {
    return this.prisma.enseignant.delete({
      where: { id },
      include: { disponibilites: true, competences: true },
    });
  }
}
