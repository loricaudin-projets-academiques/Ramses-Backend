import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { RgpdLogService } from './rgpd-log.service';

@Controller('rgpd-log')
export class RgpdLogController {

    constructor(private rgpdLogService: RgpdLogService) { }

    @Get(':userId')
    async getRgpdlogByUserId(@Param('userId', ParseIntPipe) userId: number) {
        return await this.rgpdLogService.findByUserId(userId);
    }

}
