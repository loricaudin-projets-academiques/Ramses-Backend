import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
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

    const threeDaysFromNow = new Date();
    threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);

    const notesWithUpcomingDeadlines = await this.prisma.note.findMany({
      where: {
        isDeposited: false,
        depositDateTime: {
          lte: threeDaysFromNow,
          gte: new Date(),
        },
      },
      include: {
        assignedTeacher: true,
        subject: true,
        group: true,
      },
    });

    this.logger.log(`Found ${notesWithUpcomingDeadlines.length} notes with upcoming deadlines`);

    if (notesWithUpcomingDeadlines.length === 0) {
      return 0;
    }

    const notifiedTeachers = new Set<string>();
    const notesByTeacherAndGroup = new Map<string, Map<number, { teacher: any; notes: any[]; group: any }>>();

    for (const note of notesWithUpcomingDeadlines) {
      const teacherId = note.assignedTeacherId;
      const groupId = note.groupId;

      if (!notesByTeacherAndGroup.has(teacherId)) {
        notesByTeacherAndGroup.set(teacherId, new Map());
      }

      const teacherGroups = notesByTeacherAndGroup.get(teacherId);

      if (!teacherGroups.has(groupId)) {
        teacherGroups.set(groupId, {
          teacher: note.assignedTeacher,
          notes: [],
          group: note.group,
        });
      }

      teacherGroups.get(groupId).notes.push(note);
    }

    for (const [teacherId, teacherGroups] of notesByTeacherAndGroup.entries()) {
      if (notifiedTeachers.has(teacherId)) {
        continue;
      }

      for (const [_, data] of teacherGroups.entries()) {
        await this.sendReminderEmail(data.teacher, data.notes, data.group);
      }

      notifiedTeachers.add(teacherId);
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

    const depositDates = notes.map(note => new Date(note.depositDateTime));
    const earliestDepositDate = new Date(Math.min(...depositDates.map(date => date.getTime())));
    const formattedDeadline = earliestDepositDate.toLocaleDateString('fr-FR');

    const notesList = notes.map(note =>
      `- ${note.subject.label} (Test du ${new Date(note.testDateTime).toLocaleDateString('fr-FR')})${note.linkTomuss ? `\n  Lien Tomuss: ${note.linkTomuss}` : ''}`
    ).join('\n');

    const subject = `Rappel : Notes à déposer avant le ${formattedDeadline}`;

    const text = `Bonjour ${teacher.firstName} ${teacher.lastName},

Nous vous rappelons que vous avez des notes à déposer pour le groupe ${group.name} dont la date limite de dépôt est le ${formattedDeadline}.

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

  /**
   * Sends a notification email to a teacher for a specific note
   * @param noteId The ID of the note to send a notification for
   * @returns Information about the notification
   */
  async sendNoteReminder(noteId: number): Promise<{ message: string; success: boolean }> {
    this.logger.log(`Sending reminder for note ID: ${noteId}`);

    const note = await this.prisma.note.findUnique({
      where: { id: noteId },
      include: {
        assignedTeacher: true,
        group: true,
        subject: true,
      },
    });

    if (!note) {
      throw new NotFoundException(`Note with ID ${noteId} not found`);
    }

    if (note.isDeposited) {
      throw new BadRequestException(`Note with ID ${noteId} is already deposited`);
    }

    if (!note.assignedTeacher.email) {
      throw new BadRequestException(`Teacher for note ID ${noteId} has no email address`);
    }

    const depositDate = new Date(note.depositDateTime);
    const formattedDeadline = depositDate.toLocaleDateString('fr-FR');
    const deadlineInfo = ` dont la date limite de dépôt est le ${formattedDeadline}`;

    const subject = `Rappel urgent : Note à déposer pour ${note.subject.label}`;

    const text = `Bonjour ${note.assignedTeacher.firstName} ${note.assignedTeacher.lastName},

Un administrateur vous rappelle que vous avez une note à déposer pour le groupe ${note.group.name}${deadlineInfo}.

Détails de la note :
- Matière : ${note.subject.label}
- Test du : ${new Date(note.testDateTime).toLocaleDateString('fr-FR')}
${note.linkTomuss ? `- Lien Tomuss : ${note.linkTomuss}` : ''}

Merci de déposer cette note dès que possible.

Cordialement,
L'équipe pédagogique`;

    try {
      await this.mailService.sendSimpleEmail(note.assignedTeacher.email, subject, text);
      this.logger.log(`Reminder email sent to ${note.assignedTeacher.email} for note ID ${noteId}`);
      return {
        success: true,
        message: `Reminder email sent to ${note.assignedTeacher.email} for note ID ${noteId}`,
      };
    } catch (error) {
      this.logger.error(`Failed to send reminder email for note ID ${noteId}: ${error.message}`);
      throw new Error(`Failed to send reminder email: ${error.message}`);
    }
  }
}
