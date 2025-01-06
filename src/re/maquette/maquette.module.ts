import { Module } from '@nestjs/common';
import { MaquetteService } from './maquette.service';
import { MaquetteController } from './maquette.controller';

@Module({
  providers: [MaquetteService],
  controllers: [MaquetteController]
})
export class MaquetteModule {}
