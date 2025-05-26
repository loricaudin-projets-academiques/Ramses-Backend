import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { RgpdLogService } from './rgpd-log.service';
import { RgpdLog } from '@prisma/client';

@Controller('rgpd-log')
export class RgpdLogController {
    constructor(private rgpdLogService: RgpdLogService) {}

    @Get(':userId')
    async getAllRgpdlogByUserId(
        @Param('userId', ParseIntPipe) userId: string,
    ): Promise<RgpdLog[]> {
        return await this.rgpdLogService.findAllLogByUserId(userId);
    }

    @Get('to-cancel-operation/:userId')
    async getRgpdLogToCancelOperation(
        @Param('userId', ParseIntPipe) userId: string,
    ): Promise<RgpdLog[]> {
        return await this.rgpdLogService.findRgpdLogWhereStateIsTrue(userId);
    }
}
