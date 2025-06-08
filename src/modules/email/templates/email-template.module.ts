import { Module } from '@nestjs/common';
import { PrismaModule } from '../../../prisma/prisma.module';
import { EmailTemplateController } from './email-template.controller';
import { EmailTemplateService } from './email-template.service';
import { MailModule } from '../../../utils/mail.module';

@Module({
    imports: [PrismaModule, MailModule],
    controllers: [EmailTemplateController],
    providers: [EmailTemplateService],
    exports: [EmailTemplateService],
})
export class EmailTemplateModule {}
