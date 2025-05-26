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
import { RessourceService } from './ressource.service';
import { CreateRessourceDto } from './dto/create-ressource.dto';
import { UpdateRessourceDto } from './dto/update-ressource.dto';

@Controller('ressources')
export class RessourceController {
    constructor(private readonly ressourceService: RessourceService) {}

    @Post()
    create(@Body() createRessourceDto: CreateRessourceDto) {
        return this.ressourceService.create(createRessourceDto);
    }

    @Get()
    findAll(@Query('maquetteId') maquetteId?: string) {
        return this.ressourceService.findAll(
            maquetteId ? +maquetteId : undefined,
        );
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.ressourceService.findOne(+id);
    }

    @Put(':id')
    update(
        @Param('id') id: string,
        @Body() updateRessourceDto: UpdateRessourceDto,
    ) {
        return this.ressourceService.update(+id, updateRessourceDto);
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.ressourceService.remove(+id);
    }

    @Get('by-teacher/:teacherId')
    async getResourcesByTeacher(@Param('teacherId') teacherId: string) {
        return await this.ressourceService.getResourcesByTeacher(teacherId);
    }
}
