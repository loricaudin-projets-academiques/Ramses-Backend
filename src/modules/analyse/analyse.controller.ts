import { Controller, Get, Query, Param } from '@nestjs/common';
import { AnalyseService } from './analyse.service';

@Controller('analyse')
export class AnalyseController {
    constructor(private readonly analyseService: AnalyseService) {}

    // === RESSOURCES EN MANQUE D'ENSEIGNANTS ===
    
    // Récupérer toutes les ressources en manque d'enseignants
    @Get('/ressources/manque-enseignants')
    async getRessourcesManqueEnseignants(@Query() filters?: {
        maquetteId?: number;
        semestre?: number;
        formation?: string;
        seuil_critique?: number; // % de couverture minimale
    }) {
        return this.analyseService.getRessourcesManqueEnseignants(filters);
    }

    // Récupérer le détail d'une ressource en manque
    @Get('/ressources/:ressourceId/manque-detail')
    async getDetailManqueRessource(@Param('ressourceId') ressourceId: number) {
        return this.analyseService.getDetailManqueRessource(+ressourceId);
    }

    // Récupérer les ressources critiques (aucun enseignant affecté)
    @Get('/ressources/critiques')
    async getRessourcesCritiques(@Query() filters?: {
        maquetteId?: number;
        formation?: string;
    }) {
        return this.analyseService.getRessourcesCritiques(filters);
    }

    // Suggestions d'affectation pour combler les manques
    @Get('/ressources/:ressourceId/suggestions-affectation')
    async getSuggestionsAffectation(
        @Param('ressourceId') ressourceId: number,
        @Query('includeCharge') includeCharge?: boolean
    ) {
        return this.analyseService.getSuggestionsAffectation(+ressourceId, includeCharge);
    }

    // === DISTRIBUTION DES HEURES PAR SEMAINE ===

    // Récupérer la distribution des heures pour une ressource
    @Get('/distribution/ressource/:ressourceId')
    async getDistributionHeuresRessource(@Param('ressourceId') ressourceId: number) {
        return this.analyseService.getDistributionHeuresRessource(+ressourceId);
    }

    // Récupérer la distribution pour une maquette complète
    @Get('/distribution/maquette/:maquetteId')
    async getDistributionHeuresMaquette(
        @Param('maquetteId') maquetteId: number,
        @Query('semestre') semestre?: number
    ) {
        return this.analyseService.getDistributionHeuresMaquette(+maquetteId, semestre ? +semestre : undefined);
    }

    // Récupérer la distribution pour un enseignant
    @Get('/distribution/enseignant/:enseignantId')
    async getDistributionHeuresEnseignant(
        @Param('enseignantId') enseignantId: string,
        @Query('maquetteId') maquetteId?: number
    ) {
        return this.analyseService.getDistributionHeuresEnseignant(enseignantId, maquetteId ? +maquetteId : undefined);
    }

    // Créer/modifier une planification
    @Get('/distribution/planifier/:ressourceId')
    async planifierDistribution(
        @Param('ressourceId') ressourceId: number,
        @Query() planification: {
            semaines: string; // Format: "1,2,3,4" ou "1-10"
            repartition: string; // Format: "CM:2,TD:4,TP:6" par semaine
        }
    ) {
        return this.analyseService.planifierDistribution(+ressourceId, planification);
    }

    // Vue calendaire de la distribution
    @Get('/distribution/calendrier')
    async getDistributionCalendaire(@Query() filters: {
        anneeId?: number;
        semestreId?: number;
        formation?: string;
        enseignantId?: string;
    }) {
        return this.analyseService.getDistributionCalendaire(filters);
    }

    // === CHARGE HORAIRE DES ENSEIGNANTS ===

    // Liste complète des enseignants avec leur charge
    @Get('/enseignants/charges')
    async getChargesEnseignants(@Query() filters?: {
        maquetteId?: number;
        formation?: string;
        seuil_max?: number; // Heures max par semaine
        tri?: 'nom' | 'charge_asc' | 'charge_desc' | 'disponibilite';
    }) {
        return this.analyseService.getChargesEnseignants(filters);
    }

    // Détail de la charge d'un enseignant spécifique
    @Get('/enseignants/:enseignantId/charge-detail')
    async getChargeDetailEnseignant(
        @Param('enseignantId') enseignantId: string,
        @Query('maquetteId') maquetteId?: number
    ) {
        return this.analyseService.getChargeDetailEnseignant(enseignantId, maquetteId ? +maquetteId : undefined);
    }

    // Enseignants surchargés
    @Get('/enseignants/surcharges')
    async getEnseignantsSurcharges(@Query() filters?: {
        seuil?: number; // Heures max par semaine (défaut: 40)
        maquetteId?: number;
    }) {
        return this.analyseService.getEnseignantsSurcharges(filters);
    }

    // Enseignants sous-chargés (disponibles)
    @Get('/enseignants/disponibles')
    async getEnseignantsDisponibles(@Query() filters?: {
        seuil_min?: number; // Heures min souhaitées (défaut: 20)
        competences?: string; // Filtrer par compétences
        maquetteId?: number;
    }) {
        return this.analyseService.getEnseignantsDisponibles(filters);
    }

    // Équilibrage des charges (suggestions de redistribution)
    @Get('/enseignants/equilibrage')
    async getSuggestionsEquilibrage(@Query() filters?: {
        maquetteId?: number;
        tolerance?: number; // Écart acceptable en %
    }) {
        return this.analyseService.getSuggestionsEquilibrage(filters);
    }

    // === RAPPORTS ET STATISTIQUES ===

    // Rapport global de couverture
    @Get('/rapports/couverture')
    async getRapportCouverture(@Query() filters?: {
        maquetteId?: number;
        formation?: string;
    }) {
        return this.analyseService.getRapportCouverture(filters);
    }

    // Statistiques de répartition
    @Get('/statistiques/repartition')
    async getStatistiquesRepartition(@Query() filters?: {
        maquetteId?: number;
        periode?: 'semestre' | 'annee';
    }) {
        return this.analyseService.getStatistiquesRepartition(filters);
    }

    // Export des données pour tableaux de bord
    @Get('/export/dashboard')
    async getDataDashboard(@Query() filters?: {
        maquetteId?: number;
        format?: 'json' | 'csv';
    }) {
        return this.analyseService.getDataDashboard(filters);
    }

    // Alertes et notifications de gestion
    @Get('/alertes')
    async getAlertes(@Query() filters?: {
        type?: 'manque' | 'surcharge' | 'critique';
        maquetteId?: number;
    }) {
        return this.analyseService.getAlertes(filters);
    }
}