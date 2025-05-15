import { Controller, Post, Body, UseGuards, BadRequestException } from '@nestjs/common';
import { MailService } from 'src/utils/mail.service';
import { AuthBlockGuard } from 'src/modules/common/guards/auth.block.guard';

class SendEmailDto {
  userIds: string[]; // Liste d'IDs utilisateurs au lieu de "to"
  subject: string;
  text: string;
  html?: string;
  isNotification?: boolean = false; // Indique s'il s'agit d'une notification ou d'un email normal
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
    if (!emailData.userIds || emailData.userIds.length === 0) {
      throw new BadRequestException('Au moins un ID utilisateur doit être fourni');
    }
    
    return this.mailService.sendSimpleEmail(
      emailData.userIds,
      emailData.subject,
      emailData.text,
      emailData.isNotification,
      emailData.html
    );
  }

  /**
   * Programme l'envoi d'un email pour une date et heure spécifiques
   */
  @Post('schedule')
  async scheduleEmail(@Body() emailData: ScheduleEmailDto) {
    if (!emailData.userIds || emailData.userIds.length === 0) {
      throw new BadRequestException('Au moins un ID utilisateur doit être fourni');
    }
    
    const scheduledTime = typeof emailData.scheduledTime === 'string' 
      ? new Date(emailData.scheduledTime)
      : emailData.scheduledTime;
      
    return this.mailService.scheduleEmail(
      emailData.userIds,
      emailData.subject,
      emailData.text,
      scheduledTime,
      emailData.isNotification,
      emailData.html
    );
  }

  /**
   * Programme l'envoi d'un email dans un nombre spécifié de minutes
   */
  @Post('schedule-minutes')
  async scheduleEmailMinutes(@Body() emailData: ScheduleEmailMinutesDto) {
    if (!emailData.userIds || emailData.userIds.length === 0) {
      throw new BadRequestException('Au moins un ID utilisateur doit être fourni');
    }
    
    return this.mailService.scheduleEmailMinutes(
      emailData.userIds,
      emailData.subject,
      emailData.text,
      emailData.minutes,
      emailData.isNotification,
      emailData.html
    );
  }
}