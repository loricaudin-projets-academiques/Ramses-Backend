import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { MailService } from 'src/utils/mail.service';
import { AuthBlockGuard } from 'src/modules/common/guards/auth.block.guard';

class SendEmailDto {
  to: string | string[];
  subject: string;
  text: string;
  html?: string;
}

class ScheduleEmailDto extends SendEmailDto {
  scheduledTime: string | number;
}

class ScheduleEmailMinutesDto extends SendEmailDto {
  minutes: number;
}

@Controller('emails')
@UseGuards(AuthBlockGuard)
export class EmailController {
  constructor(private readonly mailService: MailService) {}

  /**
   * Envoie un email simple immédiatement
   */
  @Post('send')
  async sendEmail(@Body() emailData: SendEmailDto) {
    return this.mailService.sendSimpleEmail(
      emailData.to,
      emailData.subject,
      emailData.text,
      emailData.html
    );
  }

  /**
   * Programme l'envoi d'un email pour une date et heure spécifiques
   */
  @Post('schedule')
  async scheduleEmail(@Body() emailData: ScheduleEmailDto) {
    const scheduledTime = typeof emailData.scheduledTime === 'string' 
      ? new Date(emailData.scheduledTime)
      : emailData.scheduledTime;
      
    return this.mailService.scheduleEmail(
      emailData.to,
      emailData.subject,
      emailData.text,
      scheduledTime,
      emailData.html
    );
  }

  /**
   * Programme l'envoi d'un email dans un nombre spécifié de minutes
   */
  @Post('schedule-minutes')
  async scheduleEmailMinutes(@Body() emailData: ScheduleEmailMinutesDto) {
    return this.mailService.scheduleEmailMinutes(
      emailData.to,
      emailData.subject,
      emailData.text,
      emailData.minutes,
      emailData.html
    );
  }
}