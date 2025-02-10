import { Controller } from '@nestjs/common';
import { NotificationRgpdService } from './notification-rgpd.service';
import {Get, Post, ParseIntPipe, Param} from '@nestjs/common';
import { NotificationRgpd } from '@prisma/client';

@Controller('notification-rgpd')
export class NotificationRgpdController {

    constructor(private notificationRgpdService : NotificationRgpdService) {}

    @Get('notification-user/:userId')
    public async getAllNotificationRgpdForUser(@Param('userId', ParseIntPipe) userId : number) : Promise<NotificationRgpd[]>{
        return this.notificationRgpdService.getAllNotificationRgpdForUser(userId);
    }

    @Get('notification-admin/:userId')
    public async getAllNotificationRgpdForAdmin(@Param('userId', ParseIntPipe) userId : number) : Promise<NotificationRgpd[]> {
        return this.notificationRgpdService.getAllNotificationRgpdForAdmin(userId);
    }

    @Get('notification-not-view-user/:userId')
    public async getNbNotificationNotViewByUser(@Param('userId', ParseIntPipe) userId : number) : Promise<{nbNotif : number}> {
        return this.notificationRgpdService.getNbNotificationNotViewByUser(userId);
    }

    @Get('notification-not-view-admin/:userId')
    public async getNbNotificationNotViewByAdmin(@Param('userId', ParseIntPipe) userId : number) : Promise<{nbNotif : number}>{
        return this.notificationRgpdService.getNbNotificationNotViewByAdmin(userId);
    }

    @Post('send-notification-user/:userId/:message/:typeData')
    public async sendNotificationFromUser(@Param('userId', ParseIntPipe) userId : number, @Param('message') message : string, @Param('typeData', ParseIntPipe) typeData : number) : Promise<any>{
        return this.notificationRgpdService.sendNotifFromUser(userId, message, typeData);
    }

    @Post('send-notification-admin/:userId/:message/:typeData')
    public async sendNotificationFromAdmin(@Param('userId', ParseIntPipe) userId : number, @Param('message') message : string, @Param('typeData', ParseIntPipe) typeData : number) : Promise<any> {
        return this.notificationRgpdService.sendNotifFromAdmin(userId, message, typeData);
    }

}
