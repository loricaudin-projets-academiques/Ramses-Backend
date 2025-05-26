import {
    Controller,
    Get,
    Post,
    Body,
    Param,
    Put,
    Delete,
    Query,
} from '@nestjs/common';
import { PlanificationService } from './planification.service';
import { CreatePlanificationDto } from './dto/create-planification.dto';
import { UpdatePlanificationDto } from './dto/update-planification.dto';

@Controller('planifications')
export class PlanificationController {
    constructor(private readonly planificationService: PlanificationService) {}

    @Post()
    create(@Body() createPlanificationDto: CreatePlanificationDto) {
        return this.planificationService.create(createPlanificationDto);
    }

    @Get()
    findAll(
        @Query('ressourceId') ressourceId?: string,
        @Query('semaine') semaine?: string,
    ) {
        return this.planificationService.findAll(
            ressourceId ? +ressourceId : undefined,
            semaine ? +semaine : undefined,
        );
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.planificationService.findOne(+id);
    }

    @Put(':id')
    update(
        @Param('id') id: string,
        @Body() updatePlanificationDto: UpdatePlanificationDto,
    ) {
        return this.planificationService.update(+id, updatePlanificationDto);
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.planificationService.remove(+id);
    }
}
