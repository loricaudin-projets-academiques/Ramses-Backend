import { Injectable } from '@nestjs/common';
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
}
