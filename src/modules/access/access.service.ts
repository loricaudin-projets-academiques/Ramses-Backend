import { Injectable } from '@nestjs/common';
import { Access, Role } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AccessService {
    constructor(private prisma: PrismaService) {}
    async getAllAccess(): Promise<Access[]> {
        return this.prisma.access.findMany({});
    }
    async getAllAccessByRoleId(roleId: number): Promise<Access[]> {
        return this.prisma.access.findMany({
            where: {
                role: {
                    some: {
                        id: roleId,
                    },
                },
            },
        });
    }
    async getAllAccessByUserId(userId: string): Promise<Access[]> {
        const access: Access[] = [];
        const roles: Role[] = await this.prisma.role.findMany({
            where: {
                user: {
                    some: {
                        id: userId,
                    },
                },
            },
        });
        roles.forEach(async (role) => {
            const accessRole: Access[] = await this.getAllAccessByRoleId(
                role.id,
            );
            access.push(...accessRole);
        });
        return access;
    }
    async getAccessByName(name: string): Promise<Access | null> {
        return this.prisma.access.findUnique({
            where: { name: name },
        });
    }
    async getAccessById(id: number): Promise<Access | null> {
        return this.prisma.access.findUnique({
            where: { id: id },
        });
    }
    async addRoleAtAccess(roleId: number, accessId: number) {
        this.prisma.access.update({
            where: { id: accessId },
            data: {
                role: {
                    connect: {
                        id: roleId,
                    },
                },
            },
        });
    }
    async deleteRoleAtAccess(roleId: number, accessId: number) {
        this.prisma.access.update({
            where: { id: accessId },
            data: {
                role: {
                    disconnect: {
                        id: roleId,
                    },
                },
            },
        });
    }
    async checkPermission(
        userId: string,
        accessName: string,
    ): Promise<boolean> {
        const accessUser: Access[] = await this.getAllAccessByUserId(userId);
        const access: Access = await this.getAccessByName(accessName);
        const isPresent = accessUser.some(item => 
            item.id === access.id && 
            item.name === access.name && 
            item.description === access.description
        );
        return accessUser.includes(isPresent);
    }
}
