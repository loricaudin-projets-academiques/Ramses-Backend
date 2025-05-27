import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { AnalyseService } from './analyse.service';
import { AnalyseController } from './analyse.controller';

@Module({
    imports: [PrismaModule],
    providers: [AnalyseService],
    controllers: [AnalyseController],
})
export class AnalyseModule {}
