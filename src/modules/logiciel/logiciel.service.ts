import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class LogicielService {
    constructor(private readonly prisma: PrismaService) {}

    // Récupérer tous les logiciels
    async getAllLogiciels() {
        return this.prisma.logiciel.findMany({
            include: {
                ressources: {
                    include: {
                        ressource: {
                            select: {
                                id: true,
                                code: true,
                                nom: true
                            }
                        }
                    }
                }
            },
            orderBy: {
                nom: 'asc'
            }
        });
    }

    // Récupérer un logiciel par ID
    async getLogicielById(id: number) {
        const logiciel = await this.prisma.logiciel.findUnique({
            where: { id },
            include: {
                ressources: {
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
                    }
                }
            }
        });

        if (!logiciel) {
            throw new NotFoundException(`Logiciel avec l'ID ${id} non trouvé`);
        }

        return logiciel;
    }

    // Récupérer les logiciels par ressource
    async getLogicielsByRessource(ressourceId: number) {
        return this.prisma.logicielRessource.findMany({
            where: { ressourceId },
            include: {
                logiciel: true
            }
        });
    }

    // Récupérer les logiciels par type
    async getLogicielsByType(type: string) {
        return this.prisma.logiciel.findMany({
            where: { type },
            include: {
                ressources: {
                    include: {
                        ressource: {
                            select: {
                                id: true,
                                code: true,
                                nom: true
                            }
                        }
                    }
                }
            }
        });
    }

    // Créer un nouveau logiciel
    async createLogiciel(data: {
        nom: string;
        version?: string;
        editeur?: string;
        description?: string;
        type: string;
        license: string;
        url?: string;
        prerequis?: string[];
    }) {
        // Vérifier si le logiciel existe déjà
        const existingLogiciel = await this.prisma.logiciel.findFirst({
            where: {
                nom: data.nom,
                version: data.version || null
            }
        });

        if (existingLogiciel) {
            throw new BadRequestException(`Le logiciel ${data.nom} version ${data.version || 'non spécifiée'} existe déjà`);
        }

        return this.prisma.logiciel.create({
            data: {
                nom: data.nom,
                version: data.version,
                editeur: data.editeur,
                description: data.description,
                type: data.type,
                license: data.license,
                url: data.url,
                prerequis: data.prerequis || []
            }
        });
    }

    // Mettre à jour un logiciel
    async updateLogiciel(id: number, data: {
        nom?: string;
        version?: string;
        editeur?: string;
        description?: string;
        type?: string;
        license?: string;
        url?: string;
        prerequis?: string[];
    }) {
        const logiciel = await this.prisma.logiciel.findUnique({
            where: { id }
        });

        if (!logiciel) {
            throw new NotFoundException(`Logiciel avec l'ID ${id} non trouvé`);
        }

        return this.prisma.logiciel.update({
            where: { id },
            data,
            include: {
                ressources: {
                    include: {
                        ressource: {
                            select: {
                                id: true,
                                code: true,
                                nom: true
                            }
                        }
                    }
                }
            }
        });
    }

    // Supprimer un logiciel
    async deleteLogiciel(id: number) {
        const logiciel = await this.prisma.logiciel.findUnique({
            where: { id },
            include: {
                ressources: true
            }
        });

        if (!logiciel) {
            throw new NotFoundException(`Logiciel avec l'ID ${id} non trouvé`);
        }

        // Vérifier s'il y a des associations avec des ressources
        if (logiciel.ressources.length > 0) {
            throw new BadRequestException('Impossible de supprimer ce logiciel car il est associé à des ressources');
        }

        return this.prisma.logiciel.delete({
            where: { id }
        });
    }

    // Associer un logiciel à une ressource
    async associateLogicielToRessource(
        logicielId: number,
        ressourceId: number,
        options: {
            obligatoire?: boolean;
            version_minimale?: string;
        } = {}
    ) {
        // Vérifier si le logiciel existe
        const logiciel = await this.prisma.logiciel.findUnique({
            where: { id: logicielId }
        });

        if (!logiciel) {
            throw new NotFoundException(`Logiciel avec l'ID ${logicielId} non trouvé`);
        }

        // Vérifier si la ressource existe
        const ressource = await this.prisma.ressource.findUnique({
            where: { id: ressourceId }
        });

        if (!ressource) {
            throw new NotFoundException(`Ressource avec l'ID ${ressourceId} non trouvée`);
        }

        // Vérifier si l'association existe déjà
        const existingAssociation = await this.prisma.logicielRessource.findUnique({
            where: {
                logicielId_ressourceId: {
                    logicielId,
                    ressourceId
                }
            }
        });

        if (existingAssociation) {
            throw new BadRequestException('Cette association existe déjà');
        }

        return this.prisma.logicielRessource.create({
            data: {
                logicielId,
                ressourceId,
                obligatoire: options.obligatoire || false,
                version_minimale: options.version_minimale
            },
            include: {
                logiciel: true,
                ressource: true
            }
        });
    }

    // Dissocier un logiciel d'une ressource
    async dissociateLogicielFromRessource(logicielId: number, ressourceId: number) {
        const association = await this.prisma.logicielRessource.findUnique({
            where: {
                logicielId_ressourceId: {
                    logicielId,
                    ressourceId
                }
            }
        });

        if (!association) {
            throw new NotFoundException('Association non trouvée');
        }

        return this.prisma.logicielRessource.delete({
            where: {
                logicielId_ressourceId: {
                    logicielId,
                    ressourceId
                }
            }
        });
    }

    // Récupérer les ressources utilisant un logiciel
    async getRessourcesByLogiciel(logicielId: number) {
        const logiciel = await this.prisma.logiciel.findUnique({
            where: { id: logicielId }
        });

        if (!logiciel) {
            throw new NotFoundException(`Logiciel avec l'ID ${logicielId} non trouvé`);
        }

        return this.prisma.logicielRessource.findMany({
            where: { logicielId },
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
            }
        });
    }

    // Récupérer les statistiques d'utilisation des logiciels
    async getLogicielsStats() {
        const totalLogiciels = await this.prisma.logiciel.count();
        
        const logicielsParType = await this.prisma.logiciel.groupBy({
            by: ['type'],
            _count: {
                id: true
            }
        });

        const logicielsParLicense = await this.prisma.logiciel.groupBy({
            by: ['license'],
            _count: {
                id: true
            }
        });

        const logicielsLePlusUtilises = await this.prisma.logiciel.findMany({
            include: {
                _count: {
                    select: {
                        ressources: true
                    }
                }
            },
            orderBy: {
                ressources: {
                    _count: 'desc'
                }
            },
            take: 10
        });

        return {
            totalLogiciels,
            logicielsParType,
            logicielsParLicense,
            logicielsLePlusUtilises
        };
    }

    // Rechercher des logiciels
    async searchLogiciels(term: string) {
        return this.prisma.logiciel.findMany({
            where: {
                OR: [
                    {
                        nom: {
                            contains: term,
                            mode: 'insensitive'
                        }
                    },
                    {
                        editeur: {
                            contains: term,
                            mode: 'insensitive'
                        }
                    },
                    {
                        description: {
                            contains: term,
                            mode: 'insensitive'
                        }
                    }
                ]
            },
            include: {
                ressources: {
                    include: {
                        ressource: {
                            select: {
                                id: true,
                                code: true,
                                nom: true
                            }
                        }
                    }
                }
            }
        });
    }
}