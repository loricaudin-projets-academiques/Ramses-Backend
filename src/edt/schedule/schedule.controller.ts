import { Controller, Post, Get, Param, Body, Put, Query } from '@nestjs/common';
import { ScheduleService } from './schedule.service';
import { CreateScheduleDto } from './dto/create-schedule.dto';
import { UpdateScheduleDto } from './dto/update-schedule.dto';

@Controller('schedules')
export class ScheduleController {
  constructor(private readonly scheduleService: ScheduleService) {}

  @Post()
  create(@Body() dto: CreateScheduleDto) {
    return this.scheduleService.createSchedule(dto);
  }

  @Get()
  getAll(@Query('includeArchived') includeArchived?: string) {
    const includeArchivedBool = includeArchived === 'true';
    return this.scheduleService.getAllSchedules(includeArchivedBool);
  }

  @Get(':id')
  getOne(@Param('id') id: number) {
    return this.scheduleService.getScheduleById(+id);
  }

  @Put(':id')
  update(@Param('id') id: number, @Body() dto: UpdateScheduleDto) {
    return this.scheduleService.updateSchedule(+id, dto);
  }

  @Put(':id/archive')
  archive(@Param('id') id: number) {
    return this.scheduleService.archiveSchedule(+id);
  }
}
