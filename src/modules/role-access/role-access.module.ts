import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { RoleAccessService } from './role-access.service';
import { RoleAccessController } from './role-access.controller';

@Module({
    imports: [PrismaModule],
    providers: [RoleAccessService],
    controllers: [RoleAccessController],
})
export class RoleAccessModule {}
