import { Controller, Get, Body, Param, Put, ParseIntPipe } from '@nestjs/common';
import { ConsentService } from './consent.service';
import { UpdateConsentModel } from './dto/update-consent.model';

@Controller('consent')
export class ConsentController {

    constructor(private consentService: ConsentService) { }

    @Get(':userId')
    async getByUser(@Param('userId', ParseIntPipe) userId: number) {
        return await this.consentService.getAllConsentByUser(userId);
    }

    @Put('update-many')
    async updateConsent(@Body() updateConsentDto: UpdateConsentModel[]): Promise<{ message: string }> {
        try {
            for (const update of updateConsentDto) {
                const { consentId, consented, userId, purposeId } = update;
                await this.consentService.updateConsentLog(consentId, consented, userId, purposeId);
            }
            return { message: 'Consentement mis à jour avec succès' };
        } catch (error) {
            return { message: 'Erreur lors de la mise à jour des consentements' };
        }
    }

}
