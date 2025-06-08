import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { AccessService } from './access.service';
import { AccessController } from './access.controller';

@Module({
    imports: [PrismaModule],
    providers: [AccessService],
    controllers: [AccessController],
})
export class AccessModule {}
