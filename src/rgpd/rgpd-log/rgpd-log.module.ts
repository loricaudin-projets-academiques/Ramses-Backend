import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { RgpdLogController } from './rgpd-log.controller';
import { RgpdLogService } from './rgpd-log.service';

@Module({
    controllers: [RgpdLogController],
    providers: [RgpdLogService, PrismaService],
})
export class RgpdLogModule { }
