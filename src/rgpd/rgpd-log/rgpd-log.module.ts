import { Module } from '@nestjs/common';
import { RgpdLogService } from './rgpd-log.service';
import { RgpdLogController } from './rgpd-log.controller';
import { PrismaService } from '../../prisma/prisma.service';

@Module({
  controllers: [RgpdLogController],
  providers: [RgpdLogService, PrismaService],
})
export class RgpdLogModule {}
