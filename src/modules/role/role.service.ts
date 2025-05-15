import { Injectable } from "@nestjs/common";
import { Role } from "@prisma/client";
import { PrismaService } from "src/prisma/prisma.service";

@Injectable()
export class RoleService { 
    constructor(private prisma: PrismaService) { }
    
    async getAllRoles() {
        return this.prisma.role.findMany({ })
    }

    async getRoleById(id: number) { 
        return this.prisma.role.findUnique({
            where: { id: id },
        })
    }

    async createRole(name: string) {
        return this.prisma.role.create({
            data: { name: name }
        })
    }

    async updateRole(id: number, name: string) {
        return this.prisma.role.update({
            where: { id: id },
            data: { name: name }
        });
    }
    
    async deleteRole(id: number) {
        return this.prisma.role.delete({
            where: { id: id }
        })
    }

    async getAllAccessByRole(role: Role) {
        //const accessIds: Access
    }

    async getRoleByName(name: string) {
        // TODO retourne le role asoocié au nom
        const role: Role = { id: 1, name: 'Admin' };
        return role;
    }
}