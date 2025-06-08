import { Controller, Param, Post } from '@nestjs/common';
import { DynamicScheduleService } from './dynamic-schedule.service';

@Controller('dynamic-schedule')
export class DynamicScheduleController {
    constructor(
        private readonly dynamicScheduleService: DynamicScheduleService,
    ) {}

    @Post(':resourceCodes')
    getSchedules(@Param('resourceCodes') resourceCodes: string) {
        return this.dynamicScheduleService.getDynamicSchedulesFromCodes(
            resourceCodes,
        );
    }
}
