import { Module } from '@nestjs/common';
import { MessageRgpdService } from './message-rgpd.service';
import { MessageRgpdController } from './message-rgpd.controller';
import { PrismaService } from '../../prisma/prisma.service';
import { UserService } from '../../modules/user/user.service';
import { RoleService } from '../../modules/role/role.service';

@Module({
    controllers: [MessageRgpdController],
    providers: [PrismaService, MessageRgpdService, UserService, RoleService],
})
export class MessageRgpdModule {}
