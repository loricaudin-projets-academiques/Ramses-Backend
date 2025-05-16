import { Controller, Get, Param } from '@nestjs/common';
import { RoomService } from './room.service';

@Controller('room')
export class RoomController {
    constructor(private readonly roomService: RoomService) {}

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
