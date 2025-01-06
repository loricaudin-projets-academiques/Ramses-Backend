import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { EnseignantService } from './enseignant.service';
import { CreateEnseignantDto } from './create-enseignant.dto';
import { UpdateEnseignantDto } from './update-enseignant.dto';


@Controller('enseignant')
export class EnseignantController {
  constructor(private readonly enseignantService: EnseignantService) {}

  // Créer un nouvel enseignant
  @Post()
  async create(@Body() createEnseignantDto: CreateEnseignantDto) {
    return this.enseignantService.create(createEnseignantDto);
  }

  // Récupérer un enseignant par ID
  @Get(':id')
  async findOne(@Param('id') id: number) {
    return this.enseignantService.findOne(id);
  }

  // Récupérer tous les enseignants
  @Get()
  async findAll() {
    return this.enseignantService.findAll();
  }

  // Mettre à jour un enseignant
  @Put(':id')
  async update(@Param('id') id: number, @Body() updateEnseignantDto: UpdateEnseignantDto) {
    return this.enseignantService.update(id, updateEnseignantDto);
  }

  // Supprimer un enseignant
  @Delete(':id')
  async remove(@Param('id') id: number) {
    return this.enseignantService.remove(id);
  }
}
