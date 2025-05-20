import { Controller, Get, Param, Query } from '@nestjs/common';
import { RoomService } from './room.service';

@Controller('room')
export class RoomController {
  constructor(private readonly roomService: RoomService) {}
  
  @Get('availability')
  async getAvailableRoom(@Query('start') startDate: Date, @Query('end') endDate: Date){
    console.log(startDate + " " + endDate)
    return this.roomService.getAvailableRoom(startDate, endDate);
  }
  @Get('')
  async getRooms() {
    return this.roomService.getRooms();
  }

  @Get('stats/:resourceId')
  async makeStats(@Param('resourceId') resourceId: number)  {
    return this.roomService.makeStats(resourceId);
  }

  
  @Get(':resourceId2')
  async getRoom(@Param('resourceId2') resourceId: number)  {
    return this.roomService.getRoom(resourceId);
  }


}
