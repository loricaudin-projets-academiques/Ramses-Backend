import { Module } from '@nestjs/common';
import { CompanyController } from './company.controller';
import { CompanyService } from './company.service';
import { PrismaModule } from 'src/prisma/prisma.module';
import { UserService } from 'src/modules/user/user.service';

@Module({
    imports: [PrismaModule],
    controllers: [CompanyController],
    providers: [CompanyService, UserService],
    exports: [CompanyService],
})
export class CompanyModule {}
