import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ConsentService } from './consent.service';
import { ConsentController } from './consent.controller';
import { RgpdLogService } from '../rgpd-log/rgpd-log.service';

@Module({
    controllers: [ConsentController],
    providers: [ConsentService, PrismaService, RgpdLogService],
})
export class ConsentModule { }
