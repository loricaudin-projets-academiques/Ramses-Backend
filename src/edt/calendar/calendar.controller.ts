import { Controller, Get, Query } from '@nestjs/common';
import { CalendarService } from './calendar.service';

@Controller('calendar')
export class CalendarController {
  constructor(private readonly calendarService: CalendarService) {}

  @Get('events')
  async getEvents(@Query('url') url: string) {
    if (!url) {
      throw new Error('URL du fichier ICS non fournie');
    }
    return this.calendarService.fetchICSFile(url);
  }
}
