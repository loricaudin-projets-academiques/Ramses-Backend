import { Module } from '@nestjs/common';
import { ConsentLogModule } from './consent-log/consent-log.module';
import { RgpdLogService } from './rgpd-log/rgpd-log.service';
import { RgpdLogModule } from './rgpd-log/rgpd-log.module';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  imports: [PrismaModule, ConsentLogModule, RgpdLogModule],
  providers: [RgpdLogService]
})
export class RgpdModule {}
