import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { UpdateGroupDto } from './dto/update-group.dto';
import { CreateGroupDto } from './dto/create-group.dto';

@Injectable()
export class GroupService {
    constructor(private prisma: PrismaService) {}

    async createGroup(data: CreateGroupDto) {
        return this.prisma.group.create({ data });
    }

    async getAllGroups(includeArchived: boolean = false) {
        return this.prisma.group.findMany({
            where: includeArchived ? {} : { status: { not: 'archived' } },
            include: { students: true, schedules: true },
        });
    }

    async getGroupById(id: number) {
        return this.prisma.group.findUnique({
            where: { id },
            include: { students: true, schedules: true },
        });
    }

    async updateGroup(id: number, data: UpdateGroupDto) {
        return this.prisma.group.update({ where: { id }, data });
    }

    async archiveGroup(id: number) {
        return this.prisma.group.update({
            where: { id },
            data: { status: 'archived' },
        });
    }
}
