import { Controller } from '@nestjs/common';
import { NotificationRgpdService } from './notification-rgpd.service';
import { Get, Post, ParseIntPipe, Param, ParseBoolPipe } from '@nestjs/common';
import { NotificationRgpd } from '@prisma/client';

@Controller('notification-rgpd')
export class NotificationRgpdController {
    constructor(private notificationRgpdService: NotificationRgpdService) {}

    @Get('notification-user/:userId')
    public async getAllNotificationRgpdForUser(
        @Param('userId', ParseIntPipe) userId: string,
    ): Promise<NotificationRgpd[]> {
        return this.notificationRgpdService.getAllNotificationRgpdForUser(
            userId,
        );
    }

    @Get('notification-admin/:userId')
    public async getAllNotificationRgpdForAdmin(
        @Param('userId', ParseIntPipe) userId: string,
    ): Promise<NotificationRgpd[]> {
        return this.notificationRgpdService.getAllNotificationRgpdForAdmin(
            userId,
        );
    }

    @Get('notification-not-view-user/:userId')
    public async getNbNotificationNotViewByUser(
        @Param('userId', ParseIntPipe) userId: string,
    ): Promise<{ nbNotif: number }> {
        return this.notificationRgpdService.getNbNotificationNotViewByUser(
            userId,
        );
    }

    @Get('notification-not-view-admin/:userId')
    public async getNbNotificationNotViewByAdmin(
        @Param('userId', ParseIntPipe) userId: string,
    ): Promise<{ nbNotif: number }> {
        return this.notificationRgpdService.getNbNotificationNotViewByAdmin(
            userId,
        );
    }

    @Post('send-notification-user/:userId/:typeData')
    public async sendNotificationFromUser(
        @Param('userId', ParseIntPipe) userId: string,
        @Param('typeData', ParseIntPipe) typeData: number,
    ): Promise<any> {
        return this.notificationRgpdService.sendNotifFromUser(userId, typeData);
    }

    @Post('send-notification-admin/:userId/:typeData/:state')
    public async sendNotificationFromAdmin(
        @Param('userId', ParseIntPipe) userId: string,
        @Param('typeData', ParseIntPipe) typeData: number,
        @Param('state', ParseIntPipe) state: number,
    ): Promise<any> {
        return this.notificationRgpdService.sendNotifFromAdmin(
            userId,
            typeData,
            state,
        );
    }

    @Post('reset-notification-user/:userId')
    public async resetAllNotifNotViewByUser(
        @Param('userId', ParseIntPipe) userId: string,
    ): Promise<void> {
        return this.notificationRgpdService.resetNotifNotViewByUser(userId);
    }

    @Post('reset-notification-admin/:userId')
    public async resetAllNotifNotViewByAdmin(
        @Param('userId', ParseIntPipe) userId: string,
    ): Promise<void> {
        return this.notificationRgpdService.resetNotifNotViewByAdmin(userId);
    }
}
