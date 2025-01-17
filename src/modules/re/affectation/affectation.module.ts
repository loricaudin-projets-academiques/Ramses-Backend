import { Module } from '@nestjs/common';
import { AffectationController } from './affectation.controller';
import { AffectationService } from './affectation.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { UserService } from 'src/modules/user/user.service';

@Module({
  controllers: [AffectationController],
  providers: [AffectationService, PrismaService, UserService],
})
export class AffectationModule {}
