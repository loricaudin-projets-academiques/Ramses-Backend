import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { AffectationService } from './affectation.service';

@Controller('affectation')
export class AffectationController {
  constructor(private readonly affectationService: AffectationService) {}

  // Créer une nouvelle affectation
  @Post()
  async create(@Body() body: { enseignantId: number; coursId: number; heures: number }) {
    return this.affectationService.create(body);
  }

  // Récupérer une affectation par ID
  @Get(':id')
  async findOne(@Param('id') id: number) {
    return this.affectationService.findOne(id);
  }

  // Récupérer toutes les affectations
  @Get()
  async findAll() {
    return this.affectationService.findAll();
  }

  // Mettre à jour une affectation
  @Put(':id')
  async update(@Param('id') id: number, @Body() body: { heures: number }) {
    return this.affectationService.update(id, body);
  }

  // Supprimer une affectation
  @Delete(':id')
  async remove(@Param('id') id: number) {
    return this.affectationService.remove(id);
  }
}
