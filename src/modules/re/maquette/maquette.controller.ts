import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { MaquetteService } from './maquette.service';
import { CreateMaquetteDto } from './dto/create-maquette.dto';

@Controller('maquette')
export class MaquetteController {
  constructor(private readonly maquetteService: MaquetteService) { }

  // Créer une nouvelle maquette
  @Post()
  async create(@Body() body: CreateMaquetteDto) {
    return this.maquetteService.create(body);
  }

  // Mettre à jour l'année d'une maquette
  @Put(':id/annee')
  async updateYear(@Param('id') id: number, @Body() body: { nouvelleAnnee: number }) {
    return this.maquetteService.updateYear(id, body.nouvelleAnnee);
  }


  // Récupérer toutes les maquettes
  @Get()
  async findAll() {
    return this.maquetteService.findAll();
  }

  // Récupérer une maquette par ID
  @Get(':id')
  async findOne(@Param('id') id: number) {
    return this.maquetteService.findOne(id);
  }

  // Mettre à jour une maquette
  @Put(':id')
  async update(@Param('id') id: number, @Body() body: { annee?: number; formation?: string }) {
    return this.maquetteService.update(id, body);
  }

  // Supprimer une maquette
  @Delete(':id')
  async remove(@Param('id') id: number) {
    return this.maquetteService.remove(id);
  }
}
