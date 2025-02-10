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
        return this.prisma.secondRole.findMany({})
    }
    async getSecondRoleById(id: number) {
        return this.prisma.secondRole.findUnique({
            where: {id}
        })
    }
}
