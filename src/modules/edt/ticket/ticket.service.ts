import { Injectable } from '@nestjs/common';
import { Prisma, TicketStatus } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class TicketService {
  constructor(private prisma: PrismaService) {}

  async getAll() {
    return await this.prisma.ticket.findMany({
      include: {
        user: true,
        old_lesson: {
          include: {
            teacher: true,
            group: true,
            room: true,
          },
        },
        new_lesson: {
          include: {
            teacher: true,
            group: true,
            room: true,
          },
        },
      },
    });
  }

  async getByGroup(groupId: number) {
    console.log(groupId);
    return await this.prisma.ticket.findMany({
      where: {
        OR: [
          { old_lesson: { groupId: groupId } },
          { new_lesson: { groupId: groupId } },
        ],
      },
      include: {
        user: true,
        old_lesson: {
          include: {
            teacher: true,
            group: true,
            room: true,
          },
        },
        new_lesson: {
          include: {
            teacher: true,
            group: true,
            room: true,
          },
        },
      },
    });
  }

  async create(ticket: Prisma.TicketUncheckedCreateInput) {
    return await this.prisma.ticket.create({
      data: ticket,
    });
  }

  async updateStatus(ticket_id: number, status: TicketStatus) {
    return await this.prisma.ticket.update({
      where: { id: ticket_id },
      data: {
        status: status,
        updated_date: new Date(),
      },
    });
  }
}
