import { Module } from '@nestjs/common';
import { GroupeService } from './groupe.service';
import { GroupeController } from './groupe.controller';
import { PrismaModule } from '../../prisma/prisma.module';
import { UserService } from '../user/user.service';

@Module({
    imports: [PrismaModule],
    providers: [GroupeService, UserService],
    controllers: [GroupeController],
})
export class GroupeModule {}
