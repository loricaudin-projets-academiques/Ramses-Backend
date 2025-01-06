import { Module } from '@nestjs/common';
import { AffectationController } from './affectation.controller';
import { AffectationService } from './affectation.service';
import { PrismaService } from 'src/prisma/prisma.service';

@Module({
  controllers: [AffectationController],
  providers: [AffectationService, PrismaService],
})
export class AffectationModule {}
