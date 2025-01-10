import { Module } from '@nestjs/common';
import { CoursController } from './cours.controller';
import { CoursService } from './cours.service';
import { PrismaService } from 'src/prisma/prisma.service';

@Module({
  controllers: [CoursController],
  providers: [CoursService, PrismaService],
})
export class CoursModule {}
