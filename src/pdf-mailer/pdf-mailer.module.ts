import { Module } from '@nestjs/common';
import { PDFMailerService } from './pdf-mailer.service'; // Utilise 'PDFMailerService'
import { PDFMailerController } from './pdf-mailer.controller';

@Module({
    providers: [PDFMailerService],
    controllers: [PDFMailerController],
    exports: [PDFMailerService],
})
export class PDFMailerModule {}
