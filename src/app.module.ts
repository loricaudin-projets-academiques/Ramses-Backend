import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PDFMailerModule } from './pdf-mailer/pdf-mailer.module';

@Module({
  imports: [PDFMailerModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
