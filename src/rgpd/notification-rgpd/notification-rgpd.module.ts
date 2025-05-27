import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationRgpdService } from './notification-rgpd.service';
import { NotificationRgpdController } from './notification-rgpd.controller';
import { UserService } from '../../modules/user/user.service';
import { OldPersonalDataService } from '../old-personal-data/old-personal-data.service';
import { RgpdLogService } from '../rgpd-log/rgpd-log.service';

@Module({
    controllers: [NotificationRgpdController],
    providers: [
        NotificationRgpdService,
        PrismaService,
        UserService,
        OldPersonalDataService,
        RgpdLogService,
    ],
})
export class NotificationRgpdModule {}
