import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AnalyseService {
    constructor(private readonly prisma: PrismaService) {}


    async getRessourcesManqueEnseignants(filters?: {
        maquetteId?: number;
        semestre?: number;
        formation?: string;
        seuil_critique?: number;
    }) {
        const seuilCritique = filters?.seuil_critique || 80; // 80% de couverture minimale

        const ressources = await this.prisma.ressource.findMany({
            where: {
                maquette: {
                    id: filters?.maquetteId,
                    formation: filters?.formation ? { contains: filters.formation } : undefined,
                    semestre: filters?.semestre ? { semesterNumber: filters.semestre } : undefined
                }
            },
            include: {
                affectations: {
                    include: {
                        enseignant: {
                            select: {
                                id: true,
                                firstName: true,
                                lastName: true,
                                email: true
                            }
                        }
                    }
                },
                maquette: {
                    include: {
                        annee: true,
                        semestre: true
                    }
                }
            }
        });

        const ressourcesAnalysees = ressources.map(ressource => {
            const heuresRequises = ressource.heuresCM + ressource.heuresTD + ressource.heuresTP;
            const heuresAffectees = ressource.affectations.reduce(
                (sum, aff) => sum + aff.heuresCM + aff.heuresTD + aff.heuresTP,
                0
            );

            const pourcentageCouverture = heuresRequises > 0 ? (heuresAffectees / heuresRequises) * 100 : 0;
            const heuresManquantes = Math.max(0, heuresRequises - heuresAffectees);

            return {
                ...ressource,
                statistiques: {
                    heuresRequises,
                    heuresAffectees,
                    heuresManquantes,
                    pourcentageCouverture: Math.round(pourcentageCouverture * 100) / 100,
                    nombreEnseignants: ressource.affectations.length,
                    statut: pourcentageCouverture >= seuilCritique ? 'OK' : 
                           pourcentageCouverture >= 50 ? 'ATTENTION' : 'CRITIQUE'
                }
            };
        });

        // Filtrer les ressources en manque
        const ressourcesEnManque = ressourcesAnalysees.filter(
            r => r.statistiques.pourcentageCouverture < seuilCritique
        );

        return {
            total: ressourcesEnManque.length,
            seuilCritique,
            ressources: ressourcesEnManque.sort(
                (a, b) => a.statistiques.pourcentageCouverture - b.statistiques.pourcentageCouverture
            ),
            resume: {
                critiques: ressourcesEnManque.filter(r => r.statistiques.statut === 'CRITIQUE').length,
                attention: ressourcesEnManque.filter(r => r.statistiques.statut === 'ATTENTION').length,
                heuresManquantesTotal: ressourcesEnManque.reduce(
                    (sum, r) => sum + r.statistiques.heuresManquantes,
                    0
                )
            }
        };
    }

    async getDetailManqueRessource(ressourceId: number) {
        const ressource = await this.prisma.ressource.findUnique({
            where: { id: ressourceId },
            include: {
                affectations: {
                    include: {
                        enseignant: {
                            select: {
                                id: true,
                                firstName: true,
                                lastName: true,
                                email: true,
                                competences: true
                            }
                        }
                    }
                },
                maquette: {
                    include: {
                        annee: true,
                        semestre: true
                    }
                },
                planifications: true
            }
        });

        if (!ressource) {
            throw new NotFoundException(`Ressource avec l'ID ${ressourceId} non trouvée`);
        }

        const heuresRequises = {
            CM: ressource.heuresCM,
            TD: ressource.heuresTD,
            TP: ressource.heuresTP,
            total: ressource.heuresCM + ressource.heuresTD + ressource.heuresTP
        };

        const heuresAffectees = ressource.affectations.reduce(
            (acc, aff) => ({
                CM: acc.CM + aff.heuresCM,
                TD: acc.TD + aff.heuresTD,
                TP: acc.TP + aff.heuresTP,
                total: acc.total + aff.heuresCM + aff.heuresTD + aff.heuresTP
            }),
            { CM: 0, TD: 0, TP: 0, total: 0 }
        );

        const heuresManquantes = {
            CM: Math.max(0, heuresRequises.CM - heuresAffectees.CM),
            TD: Math.max(0, heuresRequises.TD - heuresAffectees.TD),
            TP: Math.max(0, heuresRequises.TP - heuresAffectees.TP),
            total: Math.max(0, heuresRequises.total - heuresAffectees.total)
        };

        return {
            ressource,
            analyse: {
                heuresRequises,
                heuresAffectees,
                heuresManquantes,
                pourcentageCouverture: {
                    CM: heuresRequises.CM > 0 ? (heuresAffectees.CM / heuresRequises.CM) * 100 : 0,
                    TD: heuresRequises.TD > 0 ? (heuresAffectees.TD / heuresRequises.TD) * 100 : 0,
                    TP: heuresRequises.TP > 0 ? (heuresAffectees.TP / heuresRequises.TP) * 100 : 0,
                    total: heuresRequises.total > 0 ? (heuresAffectees.total / heuresRequises.total) * 100 : 0
                }
            },
            planification: ressource.planifications
        };
    }

    async getRessourcesCritiques(filters?: {
        maquetteId?: number;
        formation?: string;
    }) {
        const ressourcesSansEnseignant = await this.prisma.ressource.findMany({
            where: {
                affectations: {
                    none: {}
                },
                maquette: {
                    id: filters?.maquetteId,
                    formation: filters?.formation ? { contains: filters.formation } : undefined
                }
            },
            include: {
                maquette: {
                    include: {
                        annee: true,
                        semestre: true
                    }
                }
            }
        });

        return {
            total: ressourcesSansEnseignant.length,
            ressources: ressourcesSansEnseignant.map(ressource => ({
                ...ressource,
                priorite: this.calculerPrioriteRessource(ressource),
                impact: 'CRITIQUE'
            })).sort((a, b) => b.priorite - a.priorite)
        };
    }

    async getSuggestionsAffectation(ressourceId: number, includeCharge: boolean = true) {
        const ressource = await this.getDetailManqueRessource(ressourceId);
        
        // Rechercher des enseignants compatibles
        const enseignantsCompatibles = await this.prisma.user.findMany({
            where: {
                // Filtrer les enseignants qui ont déjà des affectations (donc sont actifs)
                affectations: {
                    some: {}
                }
            },
            include: {
                affectations: {
                    include: {
                        ressource: true
                    }
                },
                competences: true,
                disponibilites: true
            }
        });

        const suggestions = await Promise.all(
            enseignantsCompatibles.map(async (enseignant) => {
                const chargeActuelle = await this.getChargeDetailEnseignant(enseignant.id);
                
                return {
                    enseignant: {
                        id: enseignant.id,
                        nom: `${enseignant.firstName} ${enseignant.lastName}`,
                        email: enseignant.email
                    },
                    compatibilite: this.calculerCompatibilite(enseignant, ressource.ressource),
                    chargeActuelle: includeCharge ? chargeActuelle : null,
                    recommendation: this.genererRecommandation(enseignant, ressource, chargeActuelle)
                };
            })
        );

        return {
            ressource: ressource.ressource,
            manque: ressource.analyse.heuresManquantes,
            suggestions: suggestions
                .filter(s => s.compatibilite.score > 0)
                .sort((a, b) => b.compatibilite.score - a.compatibilite.score)
                .slice(0, 10) // Top 10 suggestions
        };
    }

    // === DISTRIBUTION DES HEURES PAR SEMAINE ===

    async getDistributionHeuresRessource(ressourceId: number) {
        const planifications = await this.prisma.planification.findMany({
            where: { ressourceId },
            include: {
                ressource: {
                    include: {
                        maquette: {
                            include: {
                                annee: true,
                                semestre: true
                            }
                        }
                    }
                }
            },
            orderBy: { semaine: 'asc' }
        });

        if (!planifications.length) {
            return this.genererDistributionParDefaut(ressourceId);
        }

        const distribution = planifications.map(plan => ({
            semaine: plan.semaine,
            heures: {
                CM: plan.nbHeuresCM,
                TD: plan.nbHeuresTD,
                TP: plan.nbHeuresTP,
                total: plan.nbHeuresCM + plan.nbHeuresTD + plan.nbHeuresTP
            },
            cumul: this.calculerCumul(planifications, plan.semaine)
        }));

        return {
            ressource: planifications[0].ressource,
            distribution,
            resume: this.genererResumeDistribution(distribution)
        };
    }

    async getDistributionHeuresMaquette(maquetteId: number, semestre?: number) {
        const ressources = await this.prisma.ressource.findMany({
            where: {
                maquetteId,
                maquette: semestre ? {
                    semestre: { semesterNumber: semestre }
                } : undefined
            },
            include: {
                planifications: {
                    orderBy: { semaine: 'asc' }
                },
                affectations: {
                    include: {
                        enseignant: {
                            select: {
                                id: true,
                                firstName: true,
                                lastName: true
                            }
                        }
                    }
                }
            }
        });

        const distributionGlobale = this.agregerDistributionMaquette(ressources);

        return {
            maquetteId,
            semestre,
            distributionGlobale,
            ressources: ressources.map(ressource => ({
                ressource: {
                    id: ressource.id,
                    code: ressource.code,
                    nom: ressource.nom
                },
                distribution: this.traiterDistributionRessource(ressource.planifications),
                enseignants: ressource.affectations.map(aff => aff.enseignant)
            }))
        };
    }

    async getDistributionHeuresEnseignant(enseignantId: string, maquetteId?: number) {
        const affectations = await this.prisma.affectation.findMany({
            where: {
                enseignantId,
                ressource: maquetteId ? { maquetteId } : undefined
            },
            include: {
                ressource: {
                    include: {
                        planifications: {
                            orderBy: { semaine: 'asc' }
                        },
                        maquette: {
                            include: {
                                annee: true,
                                semestre: true
                            }
                        }
                    }
                }
            }
        });

        const distributionParSemaine = this.calculerDistributionEnseignant(affectations);

        return {
            enseignantId,
            maquetteId,
            distributionParSemaine,
            chargeHebdomadaire: this.calculerChargeHebdomadaire(distributionParSemaine),
            ressources: affectations.map(aff => ({
                ressource: aff.ressource,
                heuresAffectees: {
                    CM: aff.heuresCM,
                    TD: aff.heuresTD,
                    TP: aff.heuresTP
                }
            }))
        };
    }

    async planifierDistribution(ressourceId: number, planification: {
        semaines: string;
        repartition: string;
    }) {
        const semaines = this.parseSemaines(planification.semaines);
        const repartition = this.parseRepartition(planification.repartition);

        // Supprimer les anciennes planifications
        await this.prisma.planification.deleteMany({
            where: { ressourceId }
        });

        // Créer les nouvelles planifications
        const nouvellesPlanifications = semaines.map(semaine => ({
            ressourceId,
            semaine,
            nbHeuresCM: repartition.CM || 0,
            nbHeuresTD: repartition.TD || 0,
            nbHeuresTP: repartition.TP || 0
        }));

        await this.prisma.planification.createMany({
            data: nouvellesPlanifications
        });

        return this.getDistributionHeuresRessource(ressourceId);
    }

    async getDistributionCalendaire(filters: {
        anneeId?: number;
        semestreId?: number;
        formation?: string;
        enseignantId?: string;
    }) {
        const planifications = await this.prisma.planification.findMany({
            where: {
                ressource: {
                    maquette: {
                        annee: filters.anneeId ? { id: filters.anneeId } : undefined,
                        semestre: filters.semestreId ? { id: filters.semestreId } : undefined,
                        formation: filters.formation ? { contains: filters.formation } : undefined
                    },
                    affectations: filters.enseignantId ? {
                        some: { enseignantId: filters.enseignantId }
                    } : undefined
                }
            },
            include: {
                ressource: {
                    include: {
                        maquette: {
                            include: {
                                annee: true,
                                semestre: true
                            }
                        },
                        affectations: {
                            include: {
                                enseignant: {
                                    select: {
                                        id: true,
                                        firstName: true,
                                        lastName: true
                                    }
                                }
                            }
                        }
                    }
                }
            },
            orderBy: [
                { semaine: 'asc' },
                { ressource: { code: 'asc' } }
            ]
        });

        return this.genererVueCalendaire(planifications);
    }

    // === CHARGE HORAIRE DES ENSEIGNANTS ===

    async getChargesEnseignants(filters?: {
        maquetteId?: number;
        formation?: string;
        seuil_max?: number;
        tri?: 'nom' | 'charge_asc' | 'charge_desc' | 'disponibilite';
    }) {
        const enseignants = await this.prisma.user.findMany({
            where: {
                affectations: {
                    some: {
                        ressource: {
                            maquette: {
                                id: filters?.maquetteId,
                                formation: filters?.formation ? { contains: filters.formation } : undefined
                            }
                        }
                    }
                }
            },
            include: {
                affectations: {
                    where: {
                        ressource: {
                            maquette: {
                                id: filters?.maquetteId,
                                formation: filters?.formation ? { contains: filters.formation } : undefined
                            }
                        }
                    },
                    include: {
                        ressource: {
                            include: {
                                maquette: {
                                    include: {
                                        semestre: true
                                    }
                                }
                            }
                        }
                    }
                },
                disponibilites: true,
                competences: true
            }
        });

        const enseignantsAvecCharge = enseignants.map(enseignant => {
            const charge = this.calculerChargeEnseignant(enseignant.affectations);
            const disponibilites = this.calculerDisponibilites(enseignant.disponibilites);

            return {
                enseignant: {
                    id: enseignant.id,
                    nom: `${enseignant.firstName} ${enseignant.lastName}`,
                    email: enseignant.email
                },
                charge,
                disponibilites,
                competences: enseignant.competences,
                statut: this.determinerStatutCharge(charge, filters?.seuil_max),
                ressources: enseignant.affectations.map(aff => ({
                    code: aff.ressource.code,
                    nom: aff.ressource.nom,
                    heures: aff.heuresCM + aff.heuresTD + aff.heuresTP
                }))
            };
        });

        // Tri selon le critère demandé
        const enseignantsTries = this.trierEnseignants(enseignantsAvecCharge, filters?.tri);

        return {
            total: enseignantsTries.length,
            filtres: filters,
            enseignants: enseignantsTries,
            statistiques: this.calculerStatistiquesCharges(enseignantsAvecCharge)
        };
    }

    async getChargeDetailEnseignant(enseignantId: string, maquetteId?: number) {
        const enseignant = await this.prisma.user.findUnique({
            where: { id: enseignantId },
            include: {
                affectations: {
                    where: {
                        ressource: maquetteId ? { maquetteId } : undefined
                    },
                    include: {
                        ressource: {
                            include: {
                                maquette: {
                                    include: {
                                        annee: true,
                                        semestre: true
                                    }
                                },
                                planifications: true
                            }
                        }
                    }
                },
                disponibilites: true,
                competences: true
            }
        });

        if (!enseignant) {
            throw new NotFoundException(`Enseignant avec l'ID ${enseignantId} non trouvé`);
        }

        const chargeDetaille = this.calculerChargeDetaillee(enseignant.affectations);
        const distributionTemporelle = this.calculerDistributionTemporelleEnseignant(enseignant.affectations);

        return {
            enseignant: {
                id: enseignant.id,
                nom: `${enseignant.firstName} ${enseignant.lastName}`,
                email: enseignant.email
            },
            chargeDetaille,
            distributionTemporelle,
            disponibilites: enseignant.disponibilites,
            competences: enseignant.competences,
            recommandations: this.genererRecommandationsCharge(chargeDetaille)
        };
    }

    async getEnseignantsSurcharges(filters?: {
        seuil?: number;
        maquetteId?: number;
    }) {
        const seuil = filters?.seuil || 40; // 40h/semaine par défaut
        const charges = await this.getChargesEnseignants({ 
            maquetteId: filters?.maquetteId,
            seuil_max: seuil 
        });

        const surcharges = charges.enseignants.filter(
            e => e.charge.totalHebdomadaire > seuil
        );

        return {
            seuil,
            total: surcharges.length,
            enseignants: surcharges.sort(
                (a, b) => b.charge.totalHebdomadaire - a.charge.totalHebdomadaire
            ),
            recommandations: this.genererRecommandationsEquilibrage(surcharges)
        };
    }

    async getEnseignantsDisponibles(filters?: {
        seuil_min?: number;
        competences?: string;
        maquetteId?: number;
    }) {
        const seuilMin = filters?.seuil_min || 20; // 20h/semaine minimum
        const charges = await this.getChargesEnseignants({ 
            maquetteId: filters?.maquetteId 
        });

        let disponibles = charges.enseignants.filter(
            e => e.charge.totalHebdomadaire < seuilMin
        );

        // Filtrer par compétences si spécifié
        if (filters?.competences) {
            const competencesRecherchees = filters.competences.split(',');
            disponibles = disponibles.filter(e =>
                e.competences.some(comp =>
                    competencesRecherchees.some(recherche =>
                        comp.nom.toLowerCase().includes(recherche.toLowerCase())
                    )
                )
            );
        }

        return {
            seuilMin,
            competencesRecherchees: filters?.competences,
            total: disponibles.length,
            enseignants: disponibles.sort(
                (a, b) => a.charge.totalHebdomadaire - b.charge.totalHebdomadaire
            ),
            opportunites: this.identifierOpportunites(disponibles)
        };
    }

    async getSuggestionsEquilibrage(filters?: {
        maquetteId?: number;
        tolerance?: number;
    }) {
        const tolerance = filters?.tolerance || 20; // 20% d'écart acceptable
        const charges = await this.getChargesEnseignants({ 
            maquetteId: filters?.maquetteId 
        });

        const chargeMoyenne = charges.statistiques.chargeMoyenne;
        const surcharges = charges.enseignants.filter(
            e => e.charge.totalHebdomadaire > chargeMoyenne * (1 + tolerance / 100)
        );
        const sousCharges = charges.enseignants.filter(
            e => e.charge.totalHebdomadaire < chargeMoyenne * (1 - tolerance / 100)
        );

        const suggestions = this.genererSuggestionsRedistribution(surcharges, sousCharges);

        return {
            chargeMoyenne,
            tolerance,
            analyse: {
                surcharges: surcharges.length,
                sousCharges: sousCharges.length,
                equilibres: charges.enseignants.length - surcharges.length - sousCharges.length
            },
            suggestions,
            impact: this.calculerImpactEquilibrage(suggestions)
        };
    }

    // === RAPPORTS ET STATISTIQUES ===

    async getRapportCouverture(filters?: {
        maquetteId?: number;
        formation?: string;
    }) {
        const ressources = await this.prisma.ressource.findMany({
            where: {
                maquette: {
                    id: filters?.maquetteId,
                    formation: filters?.formation ? { contains: filters.formation } : undefined
                }
            },
            include: {
                affectations: true,
                maquette: {
                    include: {
                        annee: true,
                        semestre: true
                    }
                }
            }
        });

        const statistiques = this.calculerStatistiquesCouverture(ressources);

        return {
            filtres: filters,
            statistiques,
            repartition: this.analyserRepartitionCouverture(ressources),
            tendances: this.analyserTendancesCouverture(ressources),
            recommandations: this.genererRecommandationsCouverture(statistiques)
        };
    }

    async getStatistiquesRepartition(filters?: {
        maquetteId?: number;
        periode?: 'semestre' | 'annee';
    }) {
        const planifications = await this.prisma.planification.findMany({
            where: {
                ressource: {
                    maquetteId: filters?.maquetteId
                }
            },
            include: {
                ressource: {
                    include: {
                        maquette: {
                            include: {
                                annee: true,
                                semestre: true
                            }
                        },
                        affectations: {
                            include: {
                                enseignant: {
                                    select: {
                                        id: true,
                                        firstName: true,
                                        lastName: true
                                    }
                                }
                            }
                        }
                    }
                }
            }
        });

        return {
            periode: filters?.periode || 'semestre',
            repartitionParType: this.analyserRepartitionParType(planifications),
            repartitionParSemaine: this.analyserRepartitionParSemaine(planifications),
            repartitionParEnseignant: this.analyserRepartitionParEnseignant(planifications),
            pics: this.identifierPicsCharge(planifications),
            creux: this.identifierCreuxCharge(planifications)
        };
    }

    async getDataDashboard(filters?: {
        maquetteId?: number;
        format?: 'json' | 'csv';
    }) {
        const [
            ressourcesManque,
            chargesEnseignants,
            couverture,
            distribution
        ] = await Promise.all([
            this.getRessourcesManqueEnseignants({ maquetteId: filters?.maquetteId }),
            this.getChargesEnseignants({ maquetteId: filters?.maquetteId }),
            this.getRapportCouverture({ maquetteId: filters?.maquetteId }),
            this.getStatistiquesRepartition({ maquetteId: filters?.maquetteId })
        ]);

        const dashboard = {
            timestamp: new Date().toISOString(),
            maquetteId: filters?.maquetteId,
            indicateurs: {
                ressourcesEnManque: ressourcesManque.total,
                pourcentageCouverture: couverture.statistiques.pourcentageCouvertureGlobal,
                enseignantsSurcharges: chargesEnseignants.statistiques.surcharges,
                enseignantsDisponibles: chargesEnseignants.statistiques.sousCharges,
                heuresManquantes: ressourcesManque.resume.heuresManquantesTotal
            },
            donnees: {
                ressourcesManque: ressourcesManque.ressources,
                chargesEnseignants: chargesEnseignants.enseignants,
                couverture,
                distribution
            }
        };

        if (filters?.format === 'csv') {
            return this.convertirEnCSV(dashboard);
        }

        return dashboard;
    }

    async getAlertes(filters?: {
        type?: 'manque' | 'surcharge' | 'critique';
        maquetteId?: number;
    }) {
        const alertes = [];

        if (!filters?.type || filters.type === 'critique' || filters.type === 'manque') {
            const ressourcesCritiques = await this.getRessourcesCritiques({ 
                maquetteId: filters?.maquetteId 
            });
            
            alertes.push(...ressourcesCritiques.ressources.map(r => ({
                type: 'RESSOURCE_CRITIQUE',
                priorite: 'HAUTE',
                titre: `Ressource ${r.code} sans enseignant`,
                description: `La ressource "${r.nom}" n'a aucun enseignant affecté`,
                ressourceId: r.id,
                createdAt: new Date(),
                actions: [
                    'Affecter un enseignant',
                    'Réorganiser les affectations',
                    'Rechercher des remplaçants'
                ]
            })));
        }

        if (!filters?.type || filters.type === 'surcharge') {
            const surcharges = await this.getEnseignantsSurcharges({ 
                maquetteId: filters?.maquetteId 
            });
            
            alertes.push(...surcharges.enseignants.map(e => ({
                type: 'ENSEIGNANT_SURCHARGE',
                priorite: e.charge.totalHebdomadaire > 50 ? 'HAUTE' : 'MOYENNE',
                titre: `Surcharge détectée: ${e.enseignant.nom}`,
                description: `${e.charge.totalHebdomadaire}h/semaine (limite: 40h)`,
                enseignantId: e.enseignant.id,
                createdAt: new Date(),
                actions: [
                    'Redistribuer des heures',
                    'Recruter un assistant',
                    'Réorganiser les plannings'
                ]
            })));
        }

        if (!filters?.type || filters.type === 'manque') {
            const manques = await this.getRessourcesManqueEnseignants({ 
                maquetteId: filters?.maquetteId,
                seuil_critique: 70
            });
            
            alertes.push(...manques.ressources.map(r => ({
                type: 'MANQUE_COUVERTURE',
                priorite: r.statistiques.statut === 'CRITIQUE' ? 'HAUTE' : 'MOYENNE',
                titre: `Couverture insuffisante: ${r.code}`,
                description: `${r.statistiques.pourcentageCouverture}% de couverture seulement`,
                ressourceId: r.id,
                createdAt: new Date(),
                actions: [
                    'Augmenter les affectations',
                    'Trouver des enseignants disponibles',
                    'Répartir les heures'
                ]
            })));
        }

        return {
            total: alertes.length,
            alertes: alertes.sort((a, b) => {
                const prioriteOrder = { 'HAUTE': 3, 'MOYENNE': 2, 'BASSE': 1 };
                return prioriteOrder[b.priorite] - prioriteOrder[a.priorite];
            }),
            resume: {
                haute: alertes.filter(a => a.priorite === 'HAUTE').length,
                moyenne: alertes.filter(a => a.priorite === 'MOYENNE').length,
                basse: alertes.filter(a => a.priorite === 'BASSE').length
            }
        };
    }

    // === MÉTHODES UTILITAIRES PRIVÉES ===

    private calculerPrioriteRessource(ressource: any): number {
        const heuresTotal = ressource.heuresCM + ressource.heuresTD + ressource.heuresTP;
        const facteurUrgence = ressource.maquette.semestre.semesterNumber <= 2 ? 1.5 : 1;
        return heuresTotal * facteurUrgence;
    }

    private calculerCompatibilite(enseignant: any, ressource: any): { score: number; raisons: string[] } {
        let score = 50; // Score de base
        const raisons = [];

        // Vérifier les compétences
        const competencesMatches = enseignant.competences.filter(comp =>
            ressource.nom.toLowerCase().includes(comp.nom.toLowerCase()) ||
            ressource.description?.toLowerCase().includes(comp.nom.toLowerCase())
        );

        if (competencesMatches.length > 0) {
            score += 30;
            raisons.push(`Compétences correspondantes: ${competencesMatches.map(c => c.nom).join(', ')}`);
        }

        // Vérifier l'expérience dans la même maquette
        const experienceMaquette = enseignant.affectations.filter(aff =>
            aff.ressource.maquetteId === ressource.maquetteId
        );

        if (experienceMaquette.length > 0) {
            score += 20;
            raisons.push('Expérience dans la même formation');
        }

        // Vérifier la disponibilité
        if (enseignant.disponibilites.length > 0) {
            score += 10;
            raisons.push('Disponibilités renseignées');
        }

        return { score: Math.min(100, score), raisons };
    }

    private genererRecommandation(enseignant: any, ressource: any, charge: any): string {
        if (charge.charge.totalHebdomadaire > 35) {
            return 'ATTENTION: Enseignant déjà proche de la surcharge';
        }
        if (charge.charge.totalHebdomadaire < 15) {
            return 'RECOMMANDÉ: Enseignant disponible';
        }
        return 'POSSIBLE: Charge actuelle modérée';
    }

    private async genererDistributionParDefaut(ressourceId: number) {
        const ressource = await this.prisma.ressource.findUnique({
            where: { id: ressourceId },
            include: {
                maquette: {
                    include: {
                        annee: true,
                        semestre: true
                    }
                }
            }
        });

        if (!ressource) {
            throw new NotFoundException(`Ressource ${ressourceId} non trouvée`);
        }

        // Distribution uniforme sur 15 semaines par défaut
        const nbSemaines = 15;
        const heuresParSemaine = {
            CM: Math.ceil(ressource.heuresCM / nbSemaines),
            TD: Math.ceil(ressource.heuresTD / nbSemaines),
            TP: Math.ceil(ressource.heuresTP / nbSemaines)
        };

        const distribution = Array.from({ length: nbSemaines }, (_, i) => ({
            semaine: i + 1,
            heures: heuresParSemaine,
            cumul: this.calculerCumulDefaut(heuresParSemaine, i + 1)
        }));

        return {
            ressource,
            distribution,
            statut: 'DEFAUT',
            resume: this.genererResumeDistribution(distribution)
        };
    }

    private calculerCumul(planifications: any[], semaineActuelle: number): any {
        const cumulData = planifications
            .filter(p => p.semaine <= semaineActuelle)
            .reduce(
                (acc, p) => ({
                    CM: acc.CM + p.nbHeuresCM,
                    TD: acc.TD + p.nbHeuresTD,
                    TP: acc.TP + p.nbHeuresTP
                }),
                { CM: 0, TD: 0, TP: 0 }
            );

        return {
            ...cumulData,
            total: cumulData.CM + cumulData.TD + cumulData.TP
        };
    }

    private calculerCumulDefaut(heuresParSemaine: any, semaine: number): any {
        const cumul = {
            CM: heuresParSemaine.CM * semaine,
            TD: heuresParSemaine.TD * semaine,
            TP: heuresParSemaine.TP * semaine
        };

        return {
            ...cumul,
            total: cumul.CM + cumul.TD + cumul.TP
        };
    }

    private genererResumeDistribution(distribution: any[]): any {
        return {
            duree: distribution.length,
            totalHeures: distribution.reduce((sum, d) => sum + d.heures.total, 0),
            moyenneParSemaine: distribution.reduce((sum, d) => sum + d.heures.total, 0) / distribution.length,
            semaineLaPlusChargee: distribution.reduce((max, d) =>
                d.heures.total > max.heures.total ? d : max
            ),
            semaineHeure: distribution.reduce((min, d) =>
                d.heures.total < min.heures.total ? d : min
            )
        };
    }

    private parseSemaines(semaines: string): number[] {
        if (semaines.includes('-')) {
            const [debut, fin] = semaines.split('-').map(Number);
            return Array.from({ length: fin - debut + 1 }, (_, i) => debut + i);
        }
        return semaines.split(',').map(Number);
    }

    private parseRepartition(repartition: string): { CM?: number; TD?: number; TP?: number } {
        const result = {};
        repartition.split(',').forEach(part => {
            const [type, heures] = part.split(':');
            result[type.trim()] = parseInt(heures.trim());
        });
        return result;
    }

    private calculerChargeEnseignant(affectations: any[]): any {
        const charge = affectations.reduce(
            (acc, aff) => ({
                CM: acc.CM + aff.heuresCM,
                TD: acc.TD + aff.heuresTD,
                TP: acc.TP + aff.heuresTP,
                total: acc.total + aff.heuresCM + aff.heuresTD + aff.heuresTP
            }),
            { CM: 0, TD: 0, TP: 0, total: 0 }
        );

        // Estimation hebdomadaire (sur 15 semaines de cours)
        const totalHebdomadaire = charge.total / 15;

        return {
            ...charge,
            totalHebdomadaire: Math.round(totalHebdomadaire * 100) / 100,
            nombreRessources: affectations.length
        };
    }

    private calculerDisponibilites(disponibilites: any[]): any {
        const heuresParJour = {};
        let totalHeuresDisponibles = 0;

        disponibilites.forEach(dispo => {
            const debut = new Date(`2000-01-01T${dispo.debut}`);
            const fin = new Date(`2000-01-01T${dispo.fin}`);
            const heures = (fin.getTime() - debut.getTime()) / (1000 * 60 * 60);

            heuresParJour[dispo.jour] = heures;
            totalHeuresDisponibles += heures;
        });

        return {
            heuresParJour,
            totalHebdomadaire: totalHeuresDisponibles,
            joursDisponibles: Object.keys(heuresParJour).length
        };
    }

    private determinerStatutCharge(charge: any, seuilMax?: number): string {
        const seuil = seuilMax || 40;
        if (charge.totalHebdomadaire > seuil) return 'SURCHARGE';
        if (charge.totalHebdomadaire < 20) return 'SOUS_CHARGE';
        return 'NORMAL';
    }

    private trierEnseignants(enseignants: any[], critere?: string): any[] {
        switch (critere) {
            case 'charge_asc':
                return enseignants.sort((a, b) => a.charge.totalHebdomadaire - b.charge.totalHebdomadaire);
            case 'charge_desc':
                return enseignants.sort((a, b) => b.charge.totalHebdomadaire - a.charge.totalHebdomadaire);
            case 'disponibilite':
                return enseignants.sort((a, b) => b.disponibilites.totalHebdomadaire - a.disponibilites.totalHebdomadaire);
            case 'nom':
            default:
                return enseignants.sort((a, b) => a.enseignant.nom.localeCompare(b.enseignant.nom));
        }
    }

    private calculerStatistiquesCharges(enseignants: any[]): any {
        const charges = enseignants.map(e => e.charge.totalHebdomadaire);
        const chargeMoyenne = charges.reduce((sum, c) => sum + c, 0) / charges.length;

        return {
            total: enseignants.length,
            chargeMoyenne: Math.round(chargeMoyenne * 100) / 100,
            chargeMin: Math.min(...charges),
            chargeMax: Math.max(...charges),
            surcharges: enseignants.filter(e => e.charge.totalHebdomadaire > 40).length,
            sousCharges: enseignants.filter(e => e.charge.totalHebdomadaire < 20).length,
            equilibres: enseignants.filter(e => 
                e.charge.totalHebdomadaire >= 20 && e.charge.totalHebdomadaire <= 40
            ).length
        };
    }

    // Autres méthodes utilitaires...
    private calculerChargeDetaillee(affectations: any[]): any {
        // Implémentation détaillée du calcul de charge
        return {
            parRessource: affectations.map(aff => ({
                ressource: aff.ressource,
                heures: aff.heuresCM + aff.heuresTD + aff.heuresTP
            })),
            parType: {
                CM: affectations.reduce((sum, aff) => sum + aff.heuresCM, 0),
                TD: affectations.reduce((sum, aff) => sum + aff.heuresTD, 0),
                TP: affectations.reduce((sum, aff) => sum + aff.heuresTP, 0)
            },
            total: affectations.reduce((sum, aff) => 
                sum + aff.heuresCM + aff.heuresTD + aff.heuresTP, 0
            )
        };
    }

    private calculerDistributionTemporelleEnseignant(affectations: any[]): any {
        // Implémentation de la distribution temporelle
        return {
            parSemaine: {}, // À implémenter selon les planifications
            pics: [],
            creux: []
        };
    }

    private genererRecommandationsCharge(charge: any): string[] {
        const recommandations = [];
        
        if (charge.total > 600) { // Plus de 40h/semaine
            recommandations.push('Réduire la charge de travail');
            recommandations.push('Déléguer certaines ressources');
        }
        
        if (charge.total < 300) { // Moins de 20h/semaine
            recommandations.push('Augmenter les affectations');
            recommandations.push('Proposer des ressources supplémentaires');
        }

        return recommandations;
    }

    private identifierOpportunites(disponibles: any[]): any[] {
        return disponibles.map(enseignant => ({
            enseignant: enseignant.enseignant,
            capaciteSupplementaire: 40 - enseignant.charge.totalHebdomadaire,
            competences: enseignant.competences.map(c => c.nom),
            recommandation: 'Peut prendre des ressources supplémentaires'
        }));
    }

    private genererSuggestionsRedistribution(surcharges: any[], sousCharges: any[]): any[] {
        const suggestions = [];
        
        surcharges.forEach(surcharge => {
            const heuresARedistribuer = surcharge.charge.totalHebdomadaire - 35; // Objectif: 35h max
            
            const candidats = sousCharges.filter(sc => 
                sc.charge.totalHebdomadaire + heuresARedistribuer <= 35
            );

            if (candidats.length > 0) {
                suggestions.push({
                    enseignantSource: surcharge.enseignant,
                    enseignantCible: candidats[0].enseignant,
                    heuresATransferer: heuresARedistribuer,
                    impact: `Équilibrage: ${surcharge.charge.totalHebdomadaire}h → 35h`
                });
            }
        });

        return suggestions;
    }

    private calculerImpactEquilibrage(suggestions: any[]): any {
        return {
            enseignantsConcernes: suggestions.length * 2,
            heuresRedistribuees: suggestions.reduce((sum, s) => sum + s.heuresATransferer, 0),
            ameliorationEquilibre: suggestions.length > 0 ? 'Significative' : 'Aucune'
        };
    }

    private calculerStatistiquesCouverture(ressources: any[]): any {
        const totalRessources = ressources.length;
        const ressourcesConverties = ressources.filter(r => r.affectations.length > 0).length;
        
        return {
            totalRessources,
            ressourcesConverties,
            ressourcesSansEnseignant: totalRessources - ressourcesConverties,
            pourcentageCouvertureGlobal: Math.round((ressourcesConverties / totalRessources) * 100)
        };
    }

    // Autres méthodes utilitaires à implémenter selon les besoins...
    private analyserRepartitionCouverture(ressources: any[]): any { return {}; }
    private analyserTendancesCouverture(ressources: any[]): any { return {}; }
    private genererRecommandationsCouverture(stats: any): string[] { return []; }
    private analyserRepartitionParType(planifications: any[]): any { return {}; }
    private analyserRepartitionParSemaine(planifications: any[]): any { return {}; }
    private analyserRepartitionParEnseignant(planifications: any[]): any { return {}; }
    private identifierPicsCharge(planifications: any[]): any[] { return []; }
    private identifierCreuxCharge(planifications: any[]): any[] { return []; }
    private convertirEnCSV(data: any): string { return ''; }
    private agregerDistributionMaquette(ressources: any[]): any { return {}; }
    private traiterDistributionRessource(planifications: any[]): any { return {}; }
    private calculerDistributionEnseignant(affectations: any[]): any { return {}; }
    private calculerChargeHebdomadaire(distribution: any): any { return {}; }
    private genererVueCalendaire(planifications: any[]): any { return {}; }
    private genererRecommandationsEquilibrage(surcharges: any[]): string[] { return []; }
}