import { Module } from '@nestjs/common';
import { PrismaModule } from 'src/prisma/prisma.module';
import { ConsentModule } from './consent/consent.module';
import { RgpdLogModule } from './rgpd-log/rgpd-log.module';

@Module({
  imports: [PrismaModule, ConsentModule, RgpdLogModule],
  providers: []
})
export class RgpdModule { }
