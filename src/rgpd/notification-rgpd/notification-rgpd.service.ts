import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { NotificationRgpd, RoleMessageRgpd, TypeData } from '@prisma/client';

@Injectable()
export class NotificationRgpdService {

    private typeData : {id  :number, data : TypeData}[] = [
        {id : 1, data : 'DELETED_GRADES'},
        {id : 2, data : 'DELETED_TIMETABLE'},
        {id : 3, data : 'DELETED_PERSONAL_DATA'},
        {id : 4, data : 'DELETED_INTERNSHIP'}, 
        {id : 5, data : 'DELETED_ALL'}, 
    ]

    constructor(private prisma: PrismaService) {}

    public async getAllNotificationRgpdForUser(userId : number) : Promise<NotificationRgpd[]> {
        try {
            const notifs : NotificationRgpd[] = await this.prisma.notificationRgpd.findMany({
                where : {
                    AND : [
                        {userId : userId},
                        {sendByWho: 'ADMIN'}
                    ]
                }
            }); 
            return notifs;
        }catch(error) {
            const notifs : NotificationRgpd[] = [];
            return notifs; 
        }
    }

    public async getAllNotificationRgpdForAdmin(userId : number) : Promise<NotificationRgpd[]> {
        try {
            const notifs : NotificationRgpd[] = await this.prisma.notificationRgpd.findMany({
                where : {
                    AND : [
                        {userId : userId},
                        {sendByWho: 'NOTADMIN'}
                    ]
                }
            }); 
            return notifs;
        }catch(error) {
            const notifs : NotificationRgpd[] = [];
            return notifs; 
        }
    }


    public async getNbNotificationNotViewByUser(userId : number) : Promise<{nbNotif : number}> {
        try {
            const notifs : NotificationRgpd[] = await this.prisma.notificationRgpd.findMany({
                where : {
                    AND : [
                        {userId : userId},
                        {sendByWho: 'ADMIN'}, 
                        {view : false}
                    ]
                }
            });
            const notif = {nbNotif : notifs.length};
            return notif;
        }catch(error) {
            const notif = {nbNotif : 0};
            return notif;
        }
    }

    public async getNbNotificationNotViewByAdmin(userId : number) : Promise<{nbNotif : number}> {
        try {
            let notifs : NotificationRgpd[] = []; 
            notifs = await this.prisma.notificationRgpd.findMany({
                where : {
                    AND : [
                        {userId : userId},
                        {sendByWho: 'NOTADMIN'}, 
                        {view : false}
                    ]
                }
            });
            const notif = {nbNotif : notifs.length};
            return notif;
        }catch(error) {
            const notif = {nbNotif : 0};
            return notif;
        }
    }

    public async sendNotifFromUser(userId : number, message : string, typeData : number) : Promise<NotificationRgpd> {
        try {
            const type : TypeData = this.typeData.find(t => t.id === typeData).data;
            const newNotif = await this.createNotificationRgpd(userId, 'NOTADMIN', message, type); 
            return newNotif;
        } catch(error) {
            return null; 
        }
    }

    public async sendNotifFromAdmin(userId : number, message : string, typeData : number) : Promise<NotificationRgpd> {
        try {
            const type : TypeData = this.typeData.find(t => t.id === typeData).data;
            const newNotif = await this.createNotificationRgpd(userId, 'ADMIN', message, type); 
            return newNotif;
        } catch(error) {
            return null; 
        }
    }

    public async createNotificationRgpd(userId : number, sendByWho : RoleMessageRgpd, message : string, purpose : TypeData) : Promise<NotificationRgpd> {
            const newNotif = await this.prisma.notificationRgpd.create({
                data : {
                    userId : userId,
                    sendByWho : sendByWho,
                    message : message, 
                    purpose : purpose
                }
            });
            return newNotif;
    }

}
