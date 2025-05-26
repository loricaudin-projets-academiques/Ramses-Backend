import { Module } from '@nestjs/common';
import { CompanyCommentController } from './company-comment.controller';
import { CompanyCommentService } from './company-comment.service';
import { PrismaModule } from 'src/prisma/prisma.module';
import { UserService } from 'src/modules/user/user.service';

@Module({
    imports: [PrismaModule],
    controllers: [CompanyCommentController],
    providers: [CompanyCommentService, UserService],
    exports: [CompanyCommentService],
})
export class CompanyCommentModule {}
