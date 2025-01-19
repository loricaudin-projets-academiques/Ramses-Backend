import { Module } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { OldPersonalDataController } from './old-personal-data.controller';
import { OldPersonalDataService } from './old-personal-data.service';
import { UserService } from 'src/user/user.service';
import { RgpdLogService } from '../rgpd-log/rgpd-log.service';

@Module({
    controllers: [OldPersonalDataController],
    providers: [PrismaService, OldPersonalDataService, UserService, RgpdLogService]
})
export class OldPersonalDataModule { }
