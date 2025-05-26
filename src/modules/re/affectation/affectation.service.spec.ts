import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';

@Injectable()
export class AffectationService {
    constructor(private readonly prisma: PrismaService) {}

    // Créer une affectation
    async create(data: {
        enseignantId: number;
        ressourceId: number;
        heures: number;
    }) {
        try {
            return await this.prisma.affectation.create({
                data,
                include: {
                    enseignant: true,
                    ressource: true,
                },
            });
        } catch (error) {
            throw new Error("Erreur lors de la création de l'affectation");
        }
    }

    // Récupérer une affectation par ID
    async findOne(id: number) {
        const affectation = await this.prisma.affectation.findUnique({
            where: { id },
            include: {
                enseignant: true,
                ressource: true,
            },
        });
        if (!affectation) {
            throw new NotFoundException(
                `Affectation avec l'ID ${id} non trouvée`,
            );
        }
        return affectation;
    }

    // Récupérer toutes les affectations
    async findAll() {
        return this.prisma.affectation.findMany({
            include: {
                enseignant: true,
                ressource: true,
            },
        });
    }

    // Mettre à jour une affectation
    async update(id: number, data: { ressourceId?: number }) {
        try {
            return await this.prisma.affectation.update({
                where: { id },
                data,
                include: {
                    enseignant: true,
                    ressource: true,
                },
            });
        } catch (error) {
            throw new NotFoundException(
                `Impossible de mettre à jour l'affectation avec l'ID ${id}`,
            );
        }
    }

    // Supprimer une affectation
    async remove(id: number) {
        try {
            return await this.prisma.affectation.delete({
                where: { id },
            });
        } catch (error) {
            throw new NotFoundException(
                `Impossible de supprimer l'affectation avec l'ID ${id}`,
            );
        }
    }
}
