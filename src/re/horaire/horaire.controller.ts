import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { HoraireService } from './horaire.service';

@Controller('horaire')
export class HoraireController {
  constructor(private readonly horaireService: HoraireService) {}

  // Génération du planning
  @Post('/generate')
  async generate(@Body() body: { semaine: number }) {
    return this.horaireService.generatePlanning(body.semaine);
  }

  // Récupération du planning par semaine
  @Get('/:semaine')
  async getByWeek(@Param('semaine') semaine: number) {
    return this.horaireService.findHorairesBySemaine(semaine);
  }

  // Récupérer tous les horaires
  @Get()
  async findAll() {
    return this.horaireService.findAll();
  }

}

