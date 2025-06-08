import { Controller, Get, Param, Query } from '@nestjs/common';
import { RoomService } from './room.service';
import { RoomType } from '@prisma/client';

@Controller('room')
export class RoomController {
    constructor(private readonly roomService: RoomService) {}

    @Get('availability')
    async getAvailableRoom(
        @Query('start') startDate: Date,
        @Query('end') endDate: Date,
        @Query('type') type?: RoomType,
    ) {
        return this.roomService.getAvailableRoom(startDate, endDate, type);
    }
    @Get('')
    async getRooms() {
        return this.roomService.getRooms();
    }

    @Get('stats/:resourceId')
    async makeStats(@Param('resourceId') resourceId: number) {
        return this.roomService.makeStats(resourceId);
    }

    @Get(':resourceId2')
    async getRoom(@Param('resourceId2') resourceId: number) {
        return this.roomService.getRoom(resourceId);
    }
}
