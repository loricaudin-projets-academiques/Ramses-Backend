import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { Group, Role, User } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateGroupeDto } from './dto/create-groupe-dto';
import { UpdateGroupeDto } from './dto/update-groupe-dto';
import { UserService } from '../user/user.service';
import { CreateUserDTO } from '../user/dto/create-user-dto';

@Injectable()
export class GroupeService {
    constructor(
        private prisma: PrismaService,
        private readonly userService: UserService,
    ) {
    }

    async getGroupeById(id: number): Promise<Group> {
        return this.prisma.group.findUnique({
            where: { id },
            include: this.getIncludes(),
        });
    }

    async getAllGroupes(): Promise<Group[]> {
        return this.prisma.group.findMany({
            include: this.getIncludes(),
        });
    }

    async createGroupe(data: CreateGroupeDto): Promise<Group> {
        data = this.refactorCreateDto(data);
        return this.prisma.group.create({
            data,
            include: this.getIncludes(),
        });
    }

    async updateGroupeById(id: number, data: UpdateGroupeDto): Promise<Group> {
        data = this.refactorUpdateDto(data);
        console.log(data);
        return this.prisma.group.update({
            where: { id },
            data,
            include: this.getIncludes(),
        });
    }

    async deleteGroupById(id: number): Promise<Group> {
        return this.prisma.group.delete({
            where: { id },
        });
    }

    async hasEntities(groupId: number) {
        const group = await this.prisma.group.findUnique({
            where: { id: groupId },
            include: {
                students: true,
                notes: true,
                schedules: true,
                resourceModules: true,
            },
        });
        if (!group) {
            throw new NotFoundException(`Le groupe id ${groupId} n'existe pas`);
        }
        const res: {
            message: string,
        }[] = [];
        for (const note of group.notes) {
            res.push({
                message: `Note => Id: ${note.id}.`,
            });
        }
        for (const schedule of group.schedules) {
            res.push({
                message: `Calendrier => Id: ${schedule.id}, cours: ${schedule.courseName}.`,
            });
        }
        for (const student of group.students) {
            res.push({
                message: `Etudiant => Id: ${student.id}, Nom Prénom: ${student.lastName} ${student.firstName}.`,
            });
        }
        return res;
    }

    // TODO : eliott
    // async checkPermission(user: User): Promise<void> {
    //   this.userService.checkPermissions(user, [
    //     {
    //       roleToDenied: Role.STUDENT,
    //       httpException: UnauthorizedException,
    //       message: "Un étudiant n'a pas accès aux groupes."
    //     },
    //     {
    //       roleToDenied: Role.TEACHER,
    //       httpException: UnauthorizedException,
    //       message: "Un professeur n'a pas accès aux groupes."
    //     }
    //   ]);
    // }

    async getCourseNamesByGroup(groupId: number): Promise<string[]> {
        const schedules = await this.prisma.schedule.findMany({
            where: { groupId },
            select: { courseName: true },
        });
        const liste_courseName = schedules.map(schedule => schedule.courseName);
        const liste_resources = [];
        for (let i = 0; i < liste_courseName.length; i++) {
            const resources = await this.prisma.resourceApogee.findMany({
                where: {
                    label: {
                        startsWith: liste_courseName[i].substring(0, 3),
                    },
                },
            });

            for (let j = 0; j < resources.length; j++) {

                if (!liste_resources.includes(resources[j].label)) {
                    liste_resources.push(resources[j].label);
                }
            }

        }

        return liste_resources;
    }

    getIncludes() {
        return {
            students: true,
            notes: true,
            schedules: true,
            resourceModules: true,
        };
    }

    refactorCreateDto(data: CreateGroupeDto) {
        if (!data.resourceCode) {
            const { resourceCode, ...rest } = data;
            data = rest;
        }
        return data;
    }

    refactorUpdateDto(data: UpdateGroupeDto): Partial<UpdateGroupeDto> {
        const result: Partial<UpdateGroupeDto> = {};

        if (data.name !== undefined) {
            result.name = data.name;
        }

        if (data.semester !== undefined) {
            result.semester = data.semester;
        }

        if (data.notesDeadline !== undefined) {
            result.notesDeadline = new Date(data.notesDeadline).toISOString();
        }

        return result;
    }

}
