import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { MailService } from '../../utils/mail.service';
import { Cron, CronExpression, SchedulerRegistry } from '@nestjs/schedule';

@Injectable()
export class NotesReminderService {
  private readonly logger = new Logger(NotesReminderService.name);
  private currentCronName = 'notes-reminder-default';

  constructor(
    private prisma: PrismaService,
    private mailService: MailService,
    private schedulerRegistry: SchedulerRegistry,
  ) {
    this.logger.log('Notes reminder service initialized with default schedule');
  }

  /**
   * Updates the interval for the reminder job
   * @param intervalMinutes Interval in minutes between job executions
   */
  updateReminderInterval(intervalMinutes: number): void {
    this.logger.log(`Updating reminder interval to ${intervalMinutes} minutes`);

    this.logger.log(
      `Note: With @Cron decorators, the schedule is defined at compile time. ` +
      `The service will continue to run on its default schedule (EVERY_DAY_AT_1AM).`
    );
  }

  /**
   * Manually triggers the deadline check and email sending process
   */
  async manuallyTriggerReminders(): Promise<{ message: string; teachersNotified: number }> {
    this.logger.log('Manually triggering notes deadline reminders');
    const teachersNotified = await this.checkDeadlinesAndSendReminders();
    return {
      message: 'Notes deadline reminders triggered manually',
      teachersNotified,
    };
  }

  /**
   * Main method to check for upcoming deadlines and send reminders
   * @returns Number of teachers notified
   */
  @Cron(CronExpression.EVERY_DAY_AT_1AM)
  async checkDeadlinesAndSendReminders(): Promise<number> {
    this.logger.log('Checking for upcoming note deadlines...');

    const sevenDaysFromNow = new Date();
    sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);

    const groupsWithUpcomingDeadlines = await this.prisma.group.findMany({
      where: {
        notesDeadline: {
          not: null,
          lte: sevenDaysFromNow,
          gte: new Date(),
        },
      },
      include: {
        notes: {
          where: {
            isDeposited: false,
          },
          include: {
            assignedTeacher: true,
            subject: true,
          },
        },
      },
    });

    this.logger.log(`Found ${groupsWithUpcomingDeadlines.length} groups with upcoming deadlines`);

    if (groupsWithUpcomingDeadlines.length === 0) {
      return 0;
    }

    const notifiedTeachers = new Set<string>();

    for (const group of groupsWithUpcomingDeadlines) {
      if (group.notes.length === 0) {
        this.logger.log(`Group ${group.name} has no pending notes, skipping`);
        continue;
      }

      const notesByTeacher = new Map<string, { teacher: any; notes: any[] }>();

      for (const note of group.notes) {
        if (!notesByTeacher.has(note.assignedTeacherId)) {
          notesByTeacher.set(note.assignedTeacherId, {
            teacher: note.assignedTeacher,
            notes: [],
          });
        }
        notesByTeacher.get(note.assignedTeacherId).notes.push(note);
      }

      for (const [teacherId, data] of notesByTeacher.entries()) {
        if (notifiedTeachers.has(teacherId)) {
          continue;
        }

        await this.sendReminderEmail(data.teacher, data.notes, group);
        notifiedTeachers.add(teacherId);
      }
    }

    this.logger.log(`Sent reminders to ${notifiedTeachers.size} teachers`);
    return notifiedTeachers.size;
  }

  /**
   * Sends a reminder email to a teacher about pending notes
   */
  private async sendReminderEmail(teacher: any, notes: any[], group: any): Promise<void> {
    if (!teacher.email) {
      this.logger.warn(`Teacher ${teacher.id} has no email address, cannot send reminder`);
      return;
    }

    const deadlineDate = new Date(group.notesDeadline);
    const formattedDeadline = deadlineDate.toLocaleDateString('fr-FR');

    const notesList = notes.map(note =>
      `- ${note.subject.label} (Test du ${new Date(note.testDateTime).toLocaleDateString('fr-FR')})${note.linkTomuss ? `\n  Lien Tomuss: ${note.linkTomuss}` : ''}`
    ).join('\n');

    const subject = `Rappel : Notes à déposer avant le ${formattedDeadline}`;

    const text = `Bonjour ${teacher.firstName} ${teacher.lastName},

Nous vous rappelons que vous avez des notes à déposer pour le groupe ${group.name} avant le ${formattedDeadline}.

Voici la liste des notes en attente :
${notesList}

Merci de déposer ces notes dès que possible.

Cordialement,
L'équipe pédagogique`;

    try {
      await this.mailService.sendSimpleEmail(teacher.email, subject, text);
      this.logger.log(`Reminder email sent to ${teacher.email}`);
    } catch (error) {
      this.logger.error(`Failed to send reminder email to ${teacher.email}: ${error.message}`);
    }
  }
}
