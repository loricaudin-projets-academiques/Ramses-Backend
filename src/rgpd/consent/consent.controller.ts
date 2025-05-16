import {
    Controller,
    Get,
    Body,
    Param,
    Put,
    ParseIntPipe,
    Post,
} from '@nestjs/common';
import { ConsentService } from './consent.service';
import { UpdateConsentModel } from './dto/update-consent.model';
import { ConsentLog } from '@prisma/client';

@Controller('consent')
export class ConsentController {
    constructor(private consentService: ConsentService) {}

    @Get(':userId')
    async getByUser(@Param('userId', ParseIntPipe) userId: string) {
        return await this.consentService.getAllConsentByUser(userId);
    }

    @Get('get-consent-by-purpose/:userId/:typeConsent')
    async getConsentByPurpose(
        @Param('userId', ParseIntPipe) userId: string,
        @Param('typeConsent', ParseIntPipe) typeConsent: number,
    ): Promise<ConsentLog> {
        return await this.consentService.getConsentByUserIdAndByPurpose(
            userId,
            typeConsent,
        );
    }

    @Put('update-many')
    async updateConsent(
        @Body() updateConsentDto: UpdateConsentModel[],
    ): Promise<{ message: string }> {
        try {
            for (const update of updateConsentDto) {
                const { consentId, consented, userId, purposeId } = update;
                await this.consentService.updateConsentLog(
                    consentId,
                    consented,
                    userId,
                    purposeId,
                );
            }
            return { message: 'Consentement mis à jour avec succès' };
        } catch (error) {
            return {
                message: 'Erreur lors de la mise à jour des consentements',
            };
        }
    }

    @Post('update-one-consent/:userId/:purposeId/:consented')
    async updateConsentByPurposeId(
        @Param('userId', ParseIntPipe) userId: string,
        @Param('purposeId', ParseIntPipe) purposeId: number,
        @Param('consented', ParseIntPipe) consented: number,
    ) {
        return this.consentService.updateConsentByPurposeId(
            userId,
            purposeId,
            consented,
        );
    }
}
