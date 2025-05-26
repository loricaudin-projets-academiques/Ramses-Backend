import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class UserRoleService {
    constructor(private prisma: PrismaService) {}
}
