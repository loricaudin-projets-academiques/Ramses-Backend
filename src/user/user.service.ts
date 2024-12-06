import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {Note, User} from '@prisma/client';

@Injectable()
export class UserService {
    constructor(private prisma: PrismaService) {}

    async getUserById(id: number): Promise<User | null> {
        return this.prisma.user.findUnique({
            where: { id },
        });
    }
}
