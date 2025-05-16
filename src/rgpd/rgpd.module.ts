import { Module } from '@nestjs/common';
import { PrismaModule } from 'src/prisma/prisma.module';
import { ConsentModule } from './consent/consent.module';
import { RgpdLogModule } from './rgpd-log/rgpd-log.module';
import { OldPersonalDataModule } from './old-personal-data/old-personal-data.module';
import { UserService } from '../modules/user/user.service';
import { MessageRgpdModule } from './message-rgpd/message-rgpd.module';
import { NotificationRgpdModule } from './notification-rgpd/notification-rgpd.module';

@Module({
    imports: [
        PrismaModule,
        ConsentModule,
        RgpdLogModule,
        OldPersonalDataModule,
        MessageRgpdModule,
        NotificationRgpdModule,
    ],
    providers: [UserService],
    controllers: [],
})
export class RgpdModule {}
