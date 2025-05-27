import { Module } from '@nestjs/common';
import { StatistiquesService } from './statistiques.service';
import { StatistiquesController } from './statistiques.controller';
import { PrismaService } from 'src/prisma/prisma.service';

@Module({
  providers: [StatistiquesService, PrismaService],
  controllers: [StatistiquesController]
})
export class StatistiquesModule {
  
}
