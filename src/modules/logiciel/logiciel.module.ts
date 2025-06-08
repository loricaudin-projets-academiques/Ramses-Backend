import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { LogicielService } from './logiciel.service';
import { LogicielController } from './logiciel.controller';

@Module({
    imports: [PrismaModule],
    providers: [LogicielService],
    controllers: [LogicielController],
})
export class LogicielModule {}
