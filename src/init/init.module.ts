import { Module } from '@nestjs/common';
import { InitService } from './init.service';
import { InitController } from './init.controller';
import { PrismaService } from '../prisma/prisma.service';
import { RoleService } from '../modules/role/role.service';
import { CalendarService } from '../modules/edt/calendar/calendar.service';
import { AccessService } from '../modules/access/access.service';
import { UserService } from '../modules/user/user.service';

@Module({
    providers: [
        InitService,
        PrismaService,
        CalendarService,
        RoleService,
        AccessService,
        UserService,
    ],
    controllers: [InitController],
})
export class InitModule {}
