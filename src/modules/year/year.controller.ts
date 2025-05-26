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
import { YearService } from './year.service';
import { CreateYearDto } from './dto/create-year.dto';
import { UpdateYearDto } from './dto/update-year.dto';

@Controller('years')
export class YearController {
    constructor(private readonly yearService: YearService) {}

    @Post()
    create(@Body() createYearDto: CreateYearDto) {
        return this.yearService.create(createYearDto);
    }

    @Get()
    findAll() {
        return this.yearService.findAll();
    }

    @Get('/get/:id')
    findOne(@Param('id') id: string) {
        return this.yearService.findOne(+id);
    }

    @Put('/update/:id')
    update(@Param('id') id: string, @Body() updateYearDto: UpdateYearDto) {
        return this.yearService.update(+id, updateYearDto);
    }

    @Delete('/delete/:id')
    remove(@Param('id') id: string) {
        return this.yearService.remove(+id);
    }

    @Get('/startYear')
    getByStartYear(@Query('startYear') startYear: string) {
        const startDate = new Date(startYear);
        return this.yearService.findByStartYear(startDate);
    }
}
