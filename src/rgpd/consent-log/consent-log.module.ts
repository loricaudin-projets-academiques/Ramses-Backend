import { Module } from '@nestjs/common';
import { ConsentLogService } from './consent-log.service';
import { ConsentLogController } from './consent-log.controller';
import { PrismaService } from '../../prisma/prisma.service';

@Module({
  controllers: [ConsentLogController],
  providers: [ConsentLogService, PrismaService],
})
export class ConsentLogModule {}
