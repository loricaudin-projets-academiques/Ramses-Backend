import { Module } from '@nestjs/common';
import { DynamicScheduleController } from './dynamic-schedule.controller';
import { DynamicScheduleService } from './dynamic-schedule.service';

@Module({
    controllers: [DynamicScheduleController],
    providers: [DynamicScheduleService],
})
export class DynamicScheduleModule {}
