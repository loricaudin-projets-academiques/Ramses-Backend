import { Module } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { NotificationRgpdService } from './notification-rgpd.service';
import { NotificationRgpdController } from './notification-rgpd.controller';
import { UserService } from 'src/modules/user/user.service';
import { RgpdLogService } from '../rgpd-log/rgpd-log.service';

@Module({
    controllers: [NotificationRgpdController],
    providers: [NotificationRgpdService, PrismaService, UserService, RgpdLogService],
})
export class NotificationRgpdModule {}
