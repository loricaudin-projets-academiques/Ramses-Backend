import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { PrismaModule } from '../../prisma/prisma.module';
import { RoleModule } from '../role/role.module';

@Module({
    imports: [PrismaModule, RoleModule],
    providers: [UserService],
    controllers: [UserController],
})
export class UserModule {}
