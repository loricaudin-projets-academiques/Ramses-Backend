import { Controller, Get, Post, Put, Delete, Param, Body } from '@nestjs/common';
import { LogicielService } from './logiciel.service';

@Controller('logiciel')
export class LogicielController {
    constructor(private readonly logicielService: LogicielService) {}

    // Récupérer tous les logiciels
    @Get('/')
    async getAllLogiciels() {
        return this.logicielService.getAllLogiciels();
    }

    // Récupérer un logiciel par ID
    @Get('/:id')
    async getLogicielById(@Param('id') id: number) {
        return this.logicielService.getLogicielById(+id);
    }

    // Récupérer les logiciels par ressource
    @Get('/ressource/:ressourceId')
    async getLogicielsByRessource(@Param('ressourceId') ressourceId: number) {
        return this.logicielService.getLogicielsByRessource(+ressourceId);
    }

    // Récupérer les logiciels par type
    @Get('/type/:type')
    async getLogicielsByType(@Param('type') type: string) {
        return this.logicielService.getLogicielsByType(type);
    }

    // Créer un nouveau logiciel
    @Post('/')
    async createLogiciel(@Body() createLogicielDto: {
        nom: string;
        version?: string;
        editeur?: string;
        description?: string;
        type: string;
        license: string;
        url?: string;
        prerequis?: string[];
    }) {
        return this.logicielService.createLogiciel(createLogicielDto);
    }

    // Mettre à jour un logiciel
    @Put('/:id')
    async updateLogiciel(
        @Param('id') id: number,
        @Body() updateLogicielDto: {
            nom?: string;
            version?: string;
            editeur?: string;
            description?: string;
            type?: string;
            license?: string;
            url?: string;
            prerequis?: string[];
        }
    ) {
        return this.logicielService.updateLogiciel(+id, updateLogicielDto);
    }

    // Supprimer un logiciel
    @Delete('/:id')
    async deleteLogiciel(@Param('id') id: number) {
        return this.logicielService.deleteLogiciel(+id);
    }

    // Associer un logiciel à une ressource
    @Post('/:logicielId/ressource/:ressourceId')
    async associateLogicielToRessource(
        @Param('logicielId') logicielId: number,
        @Param('ressourceId') ressourceId: number,
        @Body() associationDto: {
            obligatoire?: boolean;
            version_minimale?: string;
        }
    ) {
        return this.logicielService.associateLogicielToRessource(
            +logicielId,
            +ressourceId,
            associationDto
        );
    }

    // Dissocier un logiciel d'une ressource
    @Delete('/:logicielId/ressource/:ressourceId')
    async dissociateLogicielFromRessource(
        @Param('logicielId') logicielId: number,
        @Param('ressourceId') ressourceId: number
    ) {
        return this.logicielService.dissociateLogicielFromRessource(+logicielId, +ressourceId);
    }

    // Récupérer les ressources utilisant un logiciel
    @Get('/:logicielId/ressources')
    async getRessourcesByLogiciel(@Param('logicielId') logicielId: number) {
        return this.logicielService.getRessourcesByLogiciel(+logicielId);
    }

    // Récupérer les statistiques d'utilisation des logiciels
    @Get('/stats/utilisation')
    async getLogicielsStats() {
        return this.logicielService.getLogicielsStats();
    }

    // Rechercher des logiciels par nom ou éditeur
    @Get('/search/:term')
    async searchLogiciels(@Param('term') term: string) {
        return this.logicielService.searchLogiciels(term);
    }
}