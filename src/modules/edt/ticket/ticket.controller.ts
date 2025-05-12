import { Body, Controller, Get, Param, Post, Put } from '@nestjs/common';
import { TicketService } from './ticket.service';
import { Prisma, TicketStatus } from '@prisma/client';

@Controller('ticket')
export class TicketController {
    constructor(private ticketService: TicketService) {}

    @Post()
    create(@Body() ticket: Prisma.TicketUncheckedCreateInput){
        return this.ticketService.create(ticket)
    }

    @Get()
    getAll(){
        return this.ticketService.getAll()
    }

    @Put()
    updateStatus(@Param() ticket_id:number, status: TicketStatus){
        return this.ticketService.updateStatus(ticket_id, status)
    }
}
