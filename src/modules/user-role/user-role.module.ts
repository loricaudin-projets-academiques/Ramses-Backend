import { Module } from '@nestjs/common';
import { PrismaModule } from 'src/prisma/prisma.module';
import { UserRoleService } from './user-role.service';
import { UserRoleController } from './user-role.controller';

@Module({
    imports: [PrismaModule],
    providers: [UserRoleService],
    controllers: [UserRoleController],
})
export class UserRoleModule {}
