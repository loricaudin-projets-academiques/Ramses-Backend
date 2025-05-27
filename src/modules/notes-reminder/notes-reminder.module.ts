import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { NotesReminderService } from './notes-reminder.service';
import { NotesReminderController } from './notes-reminder.controller';
import { PrismaModule } from '../../prisma/prisma.module';
import { MailModule } from '../../utils/mail.module';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    PrismaModule,
    MailModule,
  ],
  controllers: [NotesReminderController],
  providers: [NotesReminderService],
  exports: [NotesReminderService],
})
export class NotesReminderModule {}