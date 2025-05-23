import { Module } from '@nestjs/common';
import { InitService } from './init.service';
import { InitController } from './init.controller';
import { PrismaService } from 'src/prisma/prisma.service';
import { CalendarService } from 'src/modules/edt/calendar/calendar.service';
import { AccessService } from 'src/modules/access/access.service';
import { RoleService } from 'src/modules/role/role.service';
import { UserService } from 'src/modules/user/user.service';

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
