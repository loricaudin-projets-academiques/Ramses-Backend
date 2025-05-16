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
import { AffectationService } from './affectation.service';
import { CreateAffectationDto } from './dot/create-affectation.dto';
import { UpdateAffectationDto } from './dot/update-affection.dto';

@Controller('affectations')
export class AffectationController {
    constructor(private readonly affectationService: AffectationService) {}

    @Post()
    create(@Body() createAffectationDto: CreateAffectationDto) {
        return this.affectationService.create(createAffectationDto);
    }

    @Get()
    findAll(
        @Query('enseignantId') enseignantId?: string,
        @Query('ressourceId') ressourceId?: string,
    ) {
        return this.affectationService.findAll(
            enseignantId ? enseignantId : undefined,
            ressourceId ? +ressourceId : undefined,
        );
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.affectationService.findOne(+id);
    }

    @Put(':id')
    update(
        @Param('id') id: string,
        @Body() updateAffectationDto: UpdateAffectationDto,
    ) {
        return this.affectationService.update(+id, updateAffectationDto);
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.affectationService.remove(+id);
    }
}
