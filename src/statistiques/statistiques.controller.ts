import { Controller, Get, Param } from '@nestjs/common';
import { ScheduleService } from 'src/modules/edt/schedule/schedule.service';
import { StatistiquesService } from './statistiques.service';

@Controller('statistiques')
export class StatistiquesController {
    constructor(private readonly statistiqueService: StatistiquesService) {}

    @Get('professorHours/:id')
    getProfessorhoursSession(@Param('id') id: string) {
        return this.statistiqueService.getProfessorhoursSession(+id);
    }

    @Get('groupedProfessor/:id')
    getGroupedProfessorSessions(@Param('id') id: string) {
        return this.statistiqueService.getProfessorSessionsClasses(+id);
    }

    @Get('absenceProfessor/:id')
    getAbsenceProfessor(@Param('id') id: string) {
        return this.statistiqueService.getAbsenceProfessor(+id);
    }

    @Get('groupedByGroup/:id')
    getGroupedByGroupId(@Param('id') id: string) {
        return this.statistiqueService.getGroupedByGroupId(+id);
    }

    @Get('professorSessionsClasses/:id')
    getProfessorSessionsClasses(@Param('id') id: string) {
        return this.statistiqueService.getProfessorSessionsClasses(+id);
    }





}
