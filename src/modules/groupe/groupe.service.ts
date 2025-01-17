import { Injectable } from '@nestjs/common';
import { Group } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateGroupeDto } from './dto/create-groupe-dto';
import { UpdateGroupeDto } from './dto/update-groupe-dto';

@Injectable()
export class GroupeService {
  constructor(private prisma: PrismaService) {}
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
        }
    })
  }

  async deleteGroupById(id: number): Promise<Group> {
    return this.prisma.group.delete({
      where: { id },
    });
  }
}
