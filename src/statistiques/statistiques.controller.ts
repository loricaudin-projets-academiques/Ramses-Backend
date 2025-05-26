import { Controller, Get, Param, Query } from '@nestjs/common';
import { StatistiquesService } from './statistiques.service';

@Controller('statistiques')
export class StatistiquesController {
  constructor(private readonly statistiqueService: StatistiquesService) {}

  @Get('professors')
  async getAllProfessorsStatistics(@Query('search') search?: string) {
    return this.statistiqueService.getAllProfessorsStatistics(search);
  }

  @Get('rooms')
  async getAllRoomsStatistics() {
    return this.statistiqueService.getAllRoomsStatistics();
  }
}
