import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { RgpdLogService } from './rgpd-log.service';
import { CreateRgpdLogDto } from './dto/create-rgpd-log.dto';

@Controller('rgpd-logs')
export class RgpdLogController {
  constructor(private readonly rgpdService: RgpdLogService) {}

  @Post()
  create(@Body() createRgpdDto: CreateRgpdLogDto) {
    return this.rgpdService.createRgpdLog(createRgpdDto);
  }

  @Get()
  getAll() {
    return this.rgpdService.getAllRgpdLogs();
  }

  @Get(':userId')
  getByUser(@Param('userId') userId: number) {
    return this.rgpdService.getRgpdLogsByUser(+userId);
  }
}
