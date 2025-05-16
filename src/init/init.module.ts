import { Module } from '@nestjs/common';
import { InitService } from './init.service';
import { InitController } from './init.controller';
import { PrismaService } from 'src/prisma/prisma.service';
import { CalendarService } from 'src/modules/edt/calendar/calendar.service';

@Module({
    providers: [InitService, PrismaService, CalendarService],
    controllers: [InitController],
})
export class InitModule {}
