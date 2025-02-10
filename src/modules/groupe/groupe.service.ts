import { Injectable, UnauthorizedException } from '@nestjs/common';
import { Group, Role, User } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateGroupeDto } from './dto/create-groupe-dto';
import { UpdateGroupeDto } from './dto/update-groupe-dto';
import { UserService } from '../user/user.service';

@Injectable()
export class GroupeService {
  constructor(
    private prisma: PrismaService,
    private readonly userService: UserService,
  ) {}

  async getGroupeById(id: number): Promise<Group> {
      return this.prisma.group.findUnique({
        where: { id },
    })
  }

  async getAllGroupes(): Promise<Group[]> {
    return this.prisma.group.findMany({})
  }

  async createGroupe(data: CreateGroupeDto): Promise<Group> {
    return this.prisma.group.create({
      data,
    });
  }

  async updateGroupeById(id:number, data: UpdateGroupeDto): Promise<Group> {
    return this.prisma.group.update({
        where : {id},
        data: {
            name: data.name,
            semester: data.semester,
        }
    })
  }

  async deleteGroupById(id: number): Promise<Group> {
    return this.prisma.group.delete({
      where: { id },
    });
  }

  async checkPermission(user: User): Promise<void> {
    this.userService.checkPermissions(user, [
      {
        role: Role.STUDENT,
        httpException: UnauthorizedException,
        message: "Un étudiant n'a pas accès aux groupes."
      },
      {
        role: Role.TEACHER,
        httpException: UnauthorizedException,
        message: "Un professeur n'a pas accès aux groupes."
      }
    ]);
  }
}
