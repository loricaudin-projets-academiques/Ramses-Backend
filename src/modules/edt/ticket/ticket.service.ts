import { Injectable } from '@nestjs/common';
import { Prisma, TicketStatus } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class TicketService {
  constructor(private prisma: PrismaService) {}

  // async get(groupId: string | undefined, teacherId: string | undefined) {
  //   const groupCondition =
  //     groupId !== undefined
  //       ? [
  //           {
  //             OR: [
  //               { old_lesson: { groupId: +groupId } },
  //               { new_lesson: { groupId: +groupId } },
  //             ],
  //           },
  //         ]
  //       : [];

  //   const teacherCondition =
  //     teacherId !== undefined
  //       ? [
  //           {
  //             OR: [
  //               { old_lesson: { teacherId: +teacherId } },
  //               { new_lesson: { teacherId: +teacherId } },
  //             ],
  //           },
  //         ]
  //       : [];

  //   return await this.prisma.ticket.findMany({
  //     where: {
  //       AND: [...groupCondition, ...teacherCondition],
  //     },
  //     include: {
  //       user: true,
  //       old_lesson: {
  //         include: {
  //           teacher: true,
  //           group: true,
  //           room: true,
  //         },
  //       },
  //       new_lesson: {
  //         include: {
  //           teacher: true,
  //           group: true,
  //           room: true,
  //         },
  //       },
  //     },
  //   });
  // }

  async get(groupId: string | undefined, teacherId: string | undefined) {
  const orConditions = [];

  if (groupId !== undefined) {
    orConditions.push(
      { old_lesson: { groupId: +groupId } },
      { new_lesson: { groupId: +groupId } }
    );
  }

  if (teacherId !== undefined) {
    orConditions.push(
      { old_lesson: { teacherId: +teacherId } },
      { new_lesson: { teacherId: +teacherId } }
    );
  }

  const whereClause =
    orConditions.length > 0 ? { OR: orConditions } : undefined;

  return await this.prisma.ticket.findMany({
    where: whereClause,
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
