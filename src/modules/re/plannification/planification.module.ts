import { Module } from '@nestjs/common';
import { PlanificationService } from './planification.service';
import { PlanificationController } from './planification.controller';
import { PrismaModule } from '../../../prisma/prisma.module';

@Module({
    imports: [PrismaModule],
    controllers: [PlanificationController],
    providers: [PlanificationService],
    exports: [PlanificationService],
})
export class PlanificationModule {}
