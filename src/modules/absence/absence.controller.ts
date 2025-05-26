import {
    Controller,
    Get,
    Post,
    Body,
    Put,
    Param,
    Delete,
    UseGuards,
} from '@nestjs/common';
import { AbsenceService } from './absence.service';
import { Absence, AbsenceStatus } from '@prisma/client';
import { AuthBlockGuard } from 'src/modules/common/guards/auth.block.guard';
import { AuthRedirectGuard } from 'src/modules/common/guards/auth.redirect.guard';
import { AbsenceStats } from './absence.interface';

@Controller('absences')
@UseGuards(AuthBlockGuard)
export class AbsenceController {
    constructor(private absenceService: AbsenceService) {}

    @Post()
    @UseGuards(AuthRedirectGuard)
    async createAbsence(
        @Body() absence: Omit<Absence, 'id'>,
    ): Promise<Absence> {
        return this.absenceService.createAbsence(absence);
    }

    @Get()
    async getAllAbsences(): Promise<Absence[]> {
        return this.absenceService.getAllAbsences();
    }

    @Get(':id')
    async getAbsenceById(@Param('id') id: string): Promise<Absence> {
        return this.absenceService.getAbsenceById(+id);
    }

    @Get('user/:userId')
    async getAbsencesByUserId(
        @Param('userId') userId: string,
    ): Promise<Absence[]> {
        return this.absenceService.getAbsencesByUserId(userId);
    }

    @Put(':id')
    async updateAbsence(
        @Param('id') id: string,
        @Body() absence: Partial<Absence>,
    ): Promise<Absence> {
        return this.absenceService.updateAbsence(+id, absence);
    }

    @Put(':id/status')
    async updateAbsenceStatus(
        @Param('id') id: string,
        @Body('status') status: AbsenceStatus,
    ): Promise<Absence> {
        return this.absenceService.updateAbsenceStatus(+id, status);
    }

    @Put(':id/justification')
    async updateAbsenceJustification(
        @Param('id') id: string,
        @Body('justificationURL') justificationURL: string,
    ): Promise<Absence> {
        return this.absenceService.updateAbsenceJustification(
            +id,
            justificationURL,
        );
    }

    @Delete('remove/:id')
    async deleteAbsence(@Param('id') id: string): Promise<Absence> {
        return this.absenceService.deleteAbsence(+id);
    }

    @Get('stats')
    async getAbsenceStats(): Promise<AbsenceStats> {
        return this.absenceService.getAbsenceStats();
    }
}
