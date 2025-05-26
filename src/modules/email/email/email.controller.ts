import {
    Controller,
    Post,
    Body,
    UseGuards,
    BadRequestException,
} from '@nestjs/common';
import { MailService } from '../../../utils/mail.service';
import { AuthBlockGuard } from '../../../modules/common/guards/auth.block.guard';

class SendEmailDto {
  to: string | string[]; // Un ID utilisateur ou une liste d'IDs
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
<<<<<<< HEAD
  constructor(private readonly mailService: MailService) { }
=======
    constructor(private readonly mailService: MailService) {}
>>>>>>> c2020e7245fe7132f051eda4ad9d4d9541b5e546

  /**
   * Envoie un email simple immédiatement
   */
  @Post('send')
  async sendEmail(@Body() emailData: SendEmailDto) {
    if (!emailData.to) {
      throw new BadRequestException('Au moins un ID utilisateur doit être fourni');
    }

    return this.mailService.sendSimpleEmail(
      emailData.to,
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
    if (!emailData.to) {
      throw new BadRequestException('Au moins un ID utilisateur doit être fourni');
    }

    const scheduledTime = typeof emailData.scheduledTime === 'string'
      ? new Date(emailData.scheduledTime)
      : emailData.scheduledTime;

    return this.mailService.scheduleEmail(
      emailData.to,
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
    if (!emailData.to) {
      throw new BadRequestException('Au moins un ID utilisateur doit être fourni');
    }

    return this.mailService.scheduleEmailMinutes(
      emailData.to,
      emailData.subject,
      emailData.text,
      emailData.minutes,
      emailData.isNotification,
      emailData.html
    );
  }
}
