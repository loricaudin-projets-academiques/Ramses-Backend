import { Module } from '@nestjs/common';
import { GroupService } from './group.service';
import { PrismaService } from '../../../prisma/prisma.service';
import { GroupController } from './group.controller';

@Module({
    controllers: [GroupController],
    providers: [GroupService, PrismaService],
})
export class GroupModule {}
