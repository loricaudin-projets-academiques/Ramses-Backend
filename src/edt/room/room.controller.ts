import { Controller, Get, Param } from '@nestjs/common';
import { RoomService } from './room.service';

@Controller('room')
export class RoomController {
  constructor(private readonly roomService: RoomService) {}

  @Get('')
  async getRooms() {
    return await this.roomService.getRooms();
  }

  @Get(':resourceid')
  async getRoom(@Param('resourceid') resourceid: number)  {
    return await this.roomService.getRoom(resourceid);
  }

  @Get('stats/:resourceid')
  async makeStats(@Param('resourceid') resourceid: number)  {
    return await this.roomService.makeStats(resourceid);
  }
}
