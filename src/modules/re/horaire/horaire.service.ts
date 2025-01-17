import { Injectable } from '@nestjs/common';
import { Role } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class HoraireService {
  constructor(private prisma: PrismaService) {}

  // Génération du planning
  async generatePlanning(semaine: number) {
    const cours = await this.prisma.cours.findMany({ include: { maquette: true } });
    
    const enseignants = await this.prisma.user.findMany({
      where: { role: Role.PROFESSEUR },
      include: { disponibilites: true }
    });

    this.validerCours(cours);
    this.validerEnseignants(enseignants);

    const planning: any[] = [];
    const nonAffectes: any[] = [];

    for (const coursItem of cours) {
      let coursAffecte = false;

      for (const enseignant of enseignants) {
        if (this.estDisponible(enseignant, coursItem, planning)) {
          const nouveauHoraire = {
            enseignantId: enseignant.id,
            coursId: coursItem.id,
            jour: this.trouverJourDisponible(enseignant, planning),
            debut: '09:00',
            fin: '10:30',
            semaine,
          };

          planning.push(nouveauHoraire);
          coursAffecte = true;
          break;
        }
      }

      if (!coursAffecte) {
        nonAffectes.push(coursItem);
      }
    }

    await Promise.all(planning.map((horaire) => this.prisma.horaire.create({ data: horaire })));

    return { planning, nonAffectes };
  }

  // Recherche des horaires par semaine
  async findHorairesBySemaine(semaine: number) {
    return this.prisma.horaire.findMany({
      where: { semaine },
      include: {
        enseignant: true,
        cours: true,
      },
    });
  }

  // Récupérer tous les horaires
  async findAll() {
    return this.prisma.horaire.findMany({
      include: { enseignant: true, cours: true },
    });
  }


  // Vérifie si un enseignant est disponible
  private estDisponible(enseignant: any, cours: any, planning: any[]) {
    return enseignant.disponibilites.some((disponibilite) => {
      const { jour, debut, fin } = disponibilite;

      return !planning.some(
        (h) =>
          h.enseignantId === enseignant.id &&
          h.jour === jour &&
          ((h.debut >= debut && h.debut < fin) || (h.fin > debut && h.fin <= fin))
      );
    });
  }

  // Trouve un jour disponible pour l'enseignant
  private trouverJourDisponible(enseignant: any, planning: any[]) {
    const jours = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'];
    for (const jour of jours) {
      if (!planning.some((h) => h.enseignantId === enseignant.id && h.jour === jour)) {
        return jour;
      }
    }
    throw new Error(`Aucun jour disponible pour l'enseignant ${enseignant.nom}`);
  }

  // Validation des cours
  private validerCours(cours: any[]) {
    if (cours.length === 0) {
      throw new Error('Aucun cours disponible pour le planning');
    }
  }

  // Validation des enseignants
  private validerEnseignants(enseignants: any[]) {
    if (enseignants.length === 0) {
      throw new Error('Aucun enseignant disponible pour le planning');
    }
  }
}
