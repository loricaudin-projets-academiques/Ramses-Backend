import { Controller, Post, Get, Param, Body, Put, Query } from '@nestjs/common';
import { AvailabilityService } from './availability.service';
import { CreateAvailabilityDto } from './dto/create-availability.dto';
import { UpdateAvailabilityDto } from './dto/update-availability.dto';
import { Availability, CreateAvailability } from './dto/availability';

@Controller('availabilities')
export class AvailabilityController {
  constructor(private readonly availabilityService: AvailabilityService) {}

  @Post()
  create(@Body() availability: CreateAvailability) {
    console.log(availability)
    return this.availabilityService.createAvailability(availability);

  }

  @Get()
  getAll(@Query('includeArchived') includeArchived?: string) {
    // Convertit la chaîne "true" ou "false" en un booléen
    const includeArchivedBool = includeArchived === 'true';
    return this.availabilityService.getAllAvailabilities(includeArchivedBool);
  }

  @Get(':id')
  getOne(@Param('id') id: number) {
    return this.availabilityService.getAvailabilityById(+id);
  }

  @Get('teacher/:userId')
  getByTeacher(@Param('userId') userId: number) {
    return this.availabilityService.getAvailabilitiesByTeacher(+userId);
  }

  @Put(':id')
  update(@Param('id') id: number, @Body() dto: UpdateAvailabilityDto) {
    return this.availabilityService.updateAvailability(+id, dto);
  }

  @Put(':id/archive')
  archive(@Param('id') id: number) {
    return this.availabilityService.archiveAvailability(+id);
  }
}
