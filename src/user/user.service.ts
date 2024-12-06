import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {Note, Role, User} from '@prisma/client';

@Injectable()
export class UserService {
    constructor(private prisma: PrismaService) {}

    async getUserById(id: number): Promise<User | null> {
        return this.prisma.user.findUnique({
            where: { id },
        });
    }

    async getUserByCasId(casId: string): Promise<User | null> {
        return this.prisma.user.findUnique({
            where: { casId },
        });
    }
    async createUser(data: {
        casId: string;
        name: string;
        email: string;
        role: Role;
    }): Promise<User> {
        return this.prisma.user.create({
            data: {
                casId: data.casId,
                name: data.name,
                email: data.email,
                role: data.role,
            },
        });
    }



}
