import { Body, Controller, Get, Param, Post, Put, Query } from '@nestjs/common';
import { TicketService } from './ticket.service';
import { Prisma, TicketStatus } from '@prisma/client';

@Controller('ticket')
export class TicketController {
  constructor(private ticketService: TicketService) {}

  @Post()
  create(@Body() ticket: Prisma.TicketUncheckedCreateInput) {
    return this.ticketService.create(ticket);
  }

  @Get()
  getAll() {
    return this.ticketService.getAll();
  }

  @Get('/:groupId')
  getByGroup(@Param('groupId') groupId: number) {
    return this.ticketService.getByGroup(+groupId);
  }

  @Put()
  updateStatus(
    @Query() { ticket_id, status }: { ticket_id: number; status: TicketStatus },
  ) {
    return this.ticketService.updateStatus(+ticket_id, status);
  }
}
