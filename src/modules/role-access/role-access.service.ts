import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class RoleAccessService {
    constructor(private prisma: PrismaService) {}
}
