import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateScheduleDto } from './dto/create-schedule.dto';
import { UpdateScheduleDto } from './dto/update-schedule.dto';

@Injectable()
export class ScheduleService {
  constructor(private prisma: PrismaService) {}

  async createSchedule(data: CreateScheduleDto) {
    return this.prisma.schedule.create({ data });
  }

  async getAllSchedules(includeArchived: boolean = false) {
    return this.prisma.schedule.findMany({
      where: includeArchived ? {} : { course: { status: { not: 'archived' } } },
      include: { teacher: true, group: true },
    });
  }  

  async getScheduleById(id: number) {
    const schedule = await this.prisma.schedule.findUnique({ where: { id } });
    if (!schedule) throw new NotFoundException('Schedule not found');
    return schedule;
  }

  async updateSchedule(id: number, data: UpdateScheduleDto) {
    return this.prisma.schedule.update({
      where: { id },
      data: {
        courseName: data.courseName,
        startTime: data.startTime,
        endTime: data.endTime,
        ...(data.roomId ? { room: { connect: { id: data.roomId } } } : {}),
        ...(data.teacherId ? { teacher: { connect: { id: data.teacherId } } } : {}),
        ...(data.groupId ? { group: { connect: { id: data.groupId } } } : {}),
      },
    });
  }  

  async archiveSchedule(id: number) {
    const schedule = await this.prisma.schedule.findUnique({
        where: { id },
        select: { roomId: true }
    });

    if (!schedule?.roomId) {
        throw new Error("Schedule has no associated room.");
    }

    return this.prisma.room.update({
        where: { id: schedule.roomId },
        data: { type: 'CLASSROOM' }
    });
  }
}
