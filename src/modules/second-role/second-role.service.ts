import {Injectable, NotFoundException} from '@nestjs/common';
import {CreateSecondRoleDto} from "./dto/create-second-role-dto";
import {PrismaService} from "../../prisma/prisma.service";
import {SecondRole} from "@prisma/client";

@Injectable()
export class SecondRoleService {
    constructor(
        private prisma: PrismaService,
    ) {}

    async createSecondRole(data: CreateSecondRoleDto): Promise<SecondRole> {
        return this.prisma.secondRole.create({
            data,
        });
    }
    async getAllSecondRoles() {
        return this.prisma.secondRole.findMany({
            include: {
                users: true
            }
        })
    }
    async getSecondRoleById(id: number) {
        return this.prisma.secondRole.findUnique({
            where: {id},
            include: {
                users: true
            }
        })
    }
    async updateSecondRoleById(id: number, data: CreateSecondRoleDto) {
        return this.prisma.secondRole.update({
            where: {id},
            data: {
                name: data.name,
                mainRole: data.mainRole
            },
            include: {
                users: true
            }
        })
    }
    async deleteSecondRoleById(id: number) {
        return this.prisma.secondRole.delete({
            where: {id},
        })
    }
    async hasEntities(secondRoleId:number) {
        const secondRole = await this.prisma.secondRole.findUnique({
            where: { id: secondRoleId },
            include: {
                users: true
            }
        })
        if (!secondRole) {
            throw new NotFoundException(`Le second rôle id ${secondRoleId} n'existe pas`);
        }
        const res:{
            message: string,
        }[] = [];
        for (const user of secondRole.users) {
            res.push({
                message: `Utilisateur => Id: ${user.id}, Nom Prénom: ${user.lastName} ${user.firstName}.`
            });
        }
        return res;
    }
}
