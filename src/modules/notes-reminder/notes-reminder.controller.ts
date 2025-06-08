import { Controller, Post, Body, Get, Param, ParseIntPipe, Session } from '@nestjs/common';
import { NotesReminderService } from './notes-reminder.service';

@Controller('notes-reminder')
export class NotesReminderController {
  constructor(private readonly notesReminderService: NotesReminderService) {}

  /**
   * Manually triggers the notes deadline check and reminder emails
   */
  @Post('trigger')
  async triggerReminders() {
    return this.notesReminderService.manuallyTriggerReminders();
  }

  /**
   * Updates the interval for the reminder job
   * @param minutes The new interval in minutes
   */
  @Post('interval/:minutes')
  async updateInterval(@Param('minutes', ParseIntPipe) minutes: number) {
    if (minutes < 1) {
      return {
        success: false,
        message: 'Interval must be at least 1 minute',
      };
    }

    this.notesReminderService.updateReminderInterval(minutes);

    return {
      success: true,
      message: `Reminder interval updated to ${minutes} minutes`,
    };
  }

  /**
   * Gets the current status of the reminder service
   */
  @Get('status')
  async getStatus() {
    return {
      status: 'active',
      message: 'Notes reminder service is running',
    };
  }

  /**
   * Sends a reminder email for a specific note
   * @param noteId The ID of the note to send a reminder for
   */
  @Post('note/:noteId')
  async sendNoteReminder(
    @Param('noteId', ParseIntPipe) noteId: number,
  ) {
    return this.notesReminderService.sendNoteReminder(noteId);
  }
}
