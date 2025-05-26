import { Module } from '@nestjs/common';
import { RessourceService } from './ressource.service';
import { RessourceController } from './ressource.controller';
import { PrismaModule } from '../../../prisma/prisma.module';

@Module({
    imports: [PrismaModule],
    controllers: [RessourceController],
    providers: [RessourceService],
    exports: [RessourceService],
})
export class RessourceModule {}
