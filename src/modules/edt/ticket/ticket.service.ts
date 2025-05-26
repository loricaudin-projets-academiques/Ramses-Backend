import { Injectable } from '@nestjs/common';
import { Prisma, TicketStatus } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class TicketService {
  constructor(private prisma: PrismaService) {}

  async get(groupId: string | undefined, teacherId: string | undefined) {
    const groupCondition =
      groupId !== undefined
        ? [
            {
              OR: [
                { old_lesson: { groupId: +groupId } },
                { new_lesson: { groupId: +groupId } },
              ],
            },
          ]
        : [];

    const teacherCondition =
      teacherId !== undefined
        ? [
            {
              OR: [
                { old_lesson: { teacherId: teacherId } },
                { new_lesson: { teacherId: teacherId } },
              ],
            },
          ]
        : [];

    return await this.prisma.ticket.findMany({
      where: {
        AND: [...groupCondition, ...teacherCondition],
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
    // D'abord, récupérer le ticket pour accéder à ses relations
    const ticket = await this.prisma.ticket.findUnique({
      where: { id: ticket_id },
      include: {
        old_lesson: true,
        new_lesson: true,
      },
    });

    if (!ticket) {
      throw new Error(`Le ticket avec l'ID ${ticket_id} n'existe pas.`);
    }

    // Si le ticket est validé, mettre à jour les status des leçons
    if (status === 'validated') {
      // Mettre à jour la leçon d'origine (old_lesson)
      await this.prisma.schedule.update({
        where: { id: ticket.old_lesson_id },
        data: { isActual: false },
      });

      // Si une nouvelle leçon est définie, la mettre à jour aussi
      if (ticket.new_lesson_id) {
        await this.prisma.schedule.update({
          where: { id: ticket.new_lesson_id },
          data: { isActual: true },
        });
      }
    }

    // Mettre à jour le statut du ticket
    return await this.prisma.ticket.update({
      where: { id: ticket_id },
      data: {
        status,
        updated_date: new Date(),
      },
    });
  }
}
