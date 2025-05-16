import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { CalendarService } from './calendar.service';

@Controller('calendar')
export class CalendarController {
    constructor(private readonly calendarService: CalendarService) {}

    @Get('events')
    async getEvents(@Query('id') userId: any, @Query('role') role: any) {
        if (!userId && !role) {
            throw new Error('URL du fichier ICS non fournie');
        }
        return this.calendarService.getEventWithUser(userId, role);
    }

    @Get('best-room')
    async getBestRoom(@Query('date') date: any) {
        return this.calendarService.getBestRoom(`${date}`);
    }

    @Post('request')
    async createScheduleModificationRequest(@Body() body: any) {
        return this.calendarService.createScheduleModificationRequest(
            body.scheduleName,
            body.userId,
            body.roomName,
            body.start,
            body.end,
            body.type,
        );
    }
}
