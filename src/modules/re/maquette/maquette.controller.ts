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
import { MaquetteService } from './maquette.service';
import { CreateMaquetteDto } from './dto/create-maquette.dto';
import { UpdateMaquetteDto } from './dto/update-maquette.dto';

@Controller('maquettes')
export class MaquetteController {
    constructor(private readonly maquetteService: MaquetteService) {}

    @Post()
    create(@Body() createMaquetteDto: CreateMaquetteDto) {
        return this.maquetteService.create(createMaquetteDto);
    }

    @Get()
    findAll() {
        return this.maquetteService.findAll();
    }

    @Get('/get/:id')
    findOne(@Param('id') id: string) {
        return this.maquetteService.findOne(+id);
    }

    @Put('/update/:id')
    update(
        @Param('id') id: string,
        @Body() updateMaquetteDto: UpdateMaquetteDto,
    ) {
        return this.maquetteService.update(+id, updateMaquetteDto);
    }

    @Delete('/delete/:id')
    remove(@Param('id') id: string) {
        return this.maquetteService.remove(+id);
    }

    @Get('/getFormation')
    getByFormation(@Query('formation') formation: string) {
        return this.maquetteService.findByFormation(formation);
    }
}
