import { Injectable } from '@nestjs/common';
import { Prisma, TicketStatus } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class TicketService {
    constructor(private prisma: PrismaService) {}

    async getAll() { 
    return await this.prisma.ticket.findMany({
        include: {
            old_lesson: true,
            new_lesson: true
        }
    });
}

    async create(ticket:Prisma.TicketUncheckedCreateInput) {
        return await this.prisma.ticket.create({
            data: ticket
        })
    }

    async updateStatus(ticket_id: number, status: TicketStatus) {
        return await this.prisma.ticket.update({
            where: {id: ticket_id},
            data:
                {
                    status: status
                }

        })
    }

}
