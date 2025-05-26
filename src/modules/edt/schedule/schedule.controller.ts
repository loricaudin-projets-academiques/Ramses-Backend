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
    getOne(@Param('id') id: string) {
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

    @Get('validated/:teacherId/resource/:resourceId')
    async getValidatedHours(
        @Param('teacherId') teacherId: string,
        @Param('resourceId') resourceId: string,
    ) {
        const hours = await this.scheduleService.getValidatedHoursForResource(
            teacherId,
            +resourceId,
        );
        return hours;
    }

    @Get('validated/professor/:teacherId/all')
    async getValidatedHoursForAllResources(
        @Param('teacherId') teacherId: string,
    ) {
        return await this.scheduleService.getValidatedHoursForAllResources(
            teacherId,
        );
    }

    // Endpoint pour récupérer les sessions en attente de validation pour un professeur
    @Get('pending/:teacherId/:teacherId')
    async getPendingSessions(@Param('teacherId') teacherId: string) {
        return await this.scheduleService.getPendingSessionsForProfessor(
            teacherId,
        );
    }

    // Endpoint pour valider une ou plusieurs sessions (accessible par l'admin)
    @Post('validate')
    async validateSessions(
        @Body('sessionIds') sessionIds: number[],
    ): Promise<{ validatedCount: number }> {
        const count = await this.scheduleService.validateSessions(sessionIds);
        return { validatedCount: count };
    }
}
