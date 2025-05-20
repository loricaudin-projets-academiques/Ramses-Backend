import { Injectable } from '@nestjs/common';
import { Role } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class RoleService {
    constructor(private prisma: PrismaService) {}
    async getAllRoles(): Promise<Role[]> {
        return this.prisma.role.findMany({});
    }
    async getAllRolesByUserId(userId: string): Promise<Role[]> {
        return this.prisma.role.findMany({
            where: {
                user: {
                    some: {
                        id: userId,
                    },
                },
            },
        });
    }
    async getRoleById(id: number): Promise<Role> {
        return this.prisma.role.findUnique({
            where: { id: id },
        });
    }
    async getRoleByName(name: string): Promise<Role> {
        return this.prisma.role.findUnique({
            where: { name: name },
        });
    }
    async createRole(name: string): Promise<void> {
        this.prisma.role.create({
            data: { name: name },
        });
    }
    async updateRole(id: number, name: string): Promise<void> {
        this.prisma.role.update({
            where: { id: id },
            data: { name: name },
        });
    }
    async deleteRole(id: number): Promise<void> {
        this.prisma.role.delete({
            where: { id: id },
        });
    }
    async addAccessAtRole(accessId: number, roleId: number): Promise<void> {
        this.prisma.role.update({
            where: { id: roleId },
            data: {
                access: {
                    connect: {
                        id: accessId,                    
                    },
                },
            },
        });
    }
    async deleteAccessAtRole(accessId: number, roleId: number): Promise<void> {
        this.prisma.role.update({
            where: { id: roleId },
            data: {
                access: {
                    disconnect: {
                        id: accessId,                    
                    },
                },
            },
        });
    }
    async addUserAtRole(userId: string, roleId: number): Promise<void> {
        this.prisma.role.update({
            where: { id: roleId },
            data: {
                user: {
                    connect: {
                        id: userId,                    
                    },
                },
            },
        });
    }
    async deleteUserAtRole(userId: string, roleId: number): Promise<void> {
        this.prisma.role.update({
            where: { id: roleId },
            data: {
                user: {
                    disconnect: {
                        id: userId,                    
                    },
                },
            },
        });
    }
}
