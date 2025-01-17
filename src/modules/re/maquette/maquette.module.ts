import { Module } from '@nestjs/common';
import { MaquetteController } from './maquette.controller';
import { MaquetteService } from './maquette.service';
import { PrismaService } from 'src/prisma/prisma.service';

@Module({
  controllers: [MaquetteController],
  providers: [MaquetteService, PrismaService],
})
export class MaquetteModule {}
