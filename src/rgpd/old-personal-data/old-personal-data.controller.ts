import { Controller, Get, Body, Param, Put, ParseIntPipe } from '@nestjs/common';
import { OldPersonalData } from '@prisma/client';
import { OldPersonalDataService } from './old-personal-data.service';

@Controller('old-personal-data')
export class OldPersonalDataController {

    constructor(private oldPersonalDataService : OldPersonalDataService) {}

    @Put('save-old-data')
    async saveOldPersonalData(@Body() data : OldPersonalData) : Promise<{ message: string }> {
            return await this.oldPersonalDataService.createOldSaveOfPersonalData(data); 
       
    }
}
