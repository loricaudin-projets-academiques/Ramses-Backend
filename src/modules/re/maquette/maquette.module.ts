import { Module } from '@nestjs/common';
import { MaquetteService } from './maquette.service';
import { MaquetteController } from './maquette.controller';
import { PrismaModule } from '../../../prisma/prisma.module';

@Module({
    imports: [PrismaModule],
    controllers: [MaquetteController],
    providers: [MaquetteService],
    exports: [MaquetteService],
})
export class MaquetteModule {}
