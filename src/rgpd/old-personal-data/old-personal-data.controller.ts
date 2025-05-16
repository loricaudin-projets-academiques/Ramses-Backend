import { Controller, Body, Put } from '@nestjs/common';
import { OldPersonalData } from '@prisma/client';
import { OldPersonalDataService } from './old-personal-data.service';

@Controller('old-personal-data')
export class OldPersonalDataController {
    constructor(private oldPersonalDataService: OldPersonalDataService) {}

    @Put('save-old-data')
    async saveOldPersonalData(
        @Body() data: OldPersonalData,
    ): Promise<{ message: string }> {
        try {
            return await this.oldPersonalDataService.createOldSaveOfPersonalData(
                data,
            );
        } catch (error) {
            return { message: 'Erreur lors de la mise à jour de vos données' };
        }
    }

    @Put('cancel-operation')
    async cancelOperationByLogRgpd(
        @Body() body: { logId: string },
    ): Promise<{ message: string }> {
        try {
            const { logId } = body;
            return await this.oldPersonalDataService.resetOperation(logId);
        } catch (error) {
            return { message: 'Erreur lors de la récupération de vos données' };
        }
    }
}
