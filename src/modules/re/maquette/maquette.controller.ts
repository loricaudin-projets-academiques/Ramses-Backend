import { Controller, Get, Post, Body, Param, Put, Delete } from '@nestjs/common';
import { MaquetteService } from './maquette.service';
import { CreateMaquetteDto } from './dto/create-maquette.dto';
import { UpdateMaquetteDto } from './dto/update-maquette.dto';

@Controller('maquettes')
export class MaquetteController {
  constructor(private readonly maquetteService: MaquetteService) {}

  @Post()
  create(@Body() createMaquetteDto: CreateMaquetteDto) {
    return this.maquetteService.create(createMaquetteDto);
  }

  @Get()
  findAll() {
    return this.maquetteService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.maquetteService.findOne(+id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() updateMaquetteDto: UpdateMaquetteDto) {
    return this.maquetteService.update(+id, updateMaquetteDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.maquetteService.remove(+id);
  }
}
