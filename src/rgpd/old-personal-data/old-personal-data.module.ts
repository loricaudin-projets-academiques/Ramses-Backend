import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { OldPersonalDataController } from './old-personal-data.controller';
import { OldPersonalDataService } from './old-personal-data.service';
import { RgpdLogService } from '../rgpd-log/rgpd-log.service';
import { UserService } from '../../modules/user/user.service';

@Module({
    controllers: [OldPersonalDataController],
    providers: [
        PrismaService,
        OldPersonalDataService,
        UserService,
        RgpdLogService,
    ],
})
export class OldPersonalDataModule {}
