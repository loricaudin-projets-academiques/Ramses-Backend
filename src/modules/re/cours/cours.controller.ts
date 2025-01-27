import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { CoursService } from './cours.service';
import{ CreateCoursDto } from './dto/create-cours.dto';

@Controller('cours')
export class CoursController {
  constructor(private readonly coursService: CoursService) {}

  // Créer un nouveau cours
  @Post()
  async create(@Body() body: CreateCoursDto) {
    return this.coursService.create(body);
  }

  // Récupérer tous les cours
  @Get()
  async findAll() {
    return this.coursService.findAll();
  }

  // Récupérer un cours par ID
  @Get(':id')
  async findOne(@Param('id') id: number) {
    return this.coursService.findOne(id);
  }

  // Mettre à jour un cours
  @Put(':id')
  async update(@Param('id') id: number, @Body() body: { nom?: string; type?: string }) {
    return this.coursService.update(id, body);
  }

  // Supprimer un cours
  @Delete(':id')
  async remove(@Param('id') id: number) {
    return this.coursService.remove(id);
  }
}
