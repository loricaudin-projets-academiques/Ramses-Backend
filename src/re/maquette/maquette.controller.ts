import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { MaquetteService } from './maquette.service';

@Controller('maquette')
export class MaquetteController {
  constructor(private readonly maquetteService: MaquetteService) {}

  // Créer une nouvelle maquette
  @Post()
  async create(@Body() body: { annee: number; formation: string }) {
    return this.maquetteService.create(body);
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
