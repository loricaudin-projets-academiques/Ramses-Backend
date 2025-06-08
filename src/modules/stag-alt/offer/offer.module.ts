import { Module } from '@nestjs/common';
import { UserService } from '../../user/user.service';
import { OfferService } from './offer.service';
import { OfferController } from './offer.controller';
import { PrismaModule } from '../../../prisma/prisma.module';

@Module({
    imports: [PrismaModule],
    controllers: [OfferController],
    providers: [OfferService, UserService],
})
export class OfferModule {}
