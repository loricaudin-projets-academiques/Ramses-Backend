import { Module } from '@nestjs/common';
import { PrismaModule } from 'src/prisma/prisma.module';
import { ConsentModule } from './consent/consent.module';
import { RgpdLogModule } from './rgpd-log/rgpd-log.module';
import { OldPersonalDataModule } from './old-personal-data/old-personal-data.module';
import { UserService } from 'src/user/user.service';

@Module({
  imports: [PrismaModule, ConsentModule, RgpdLogModule, OldPersonalDataModule],
  providers: [UserService],
})
export class RgpdModule { }
