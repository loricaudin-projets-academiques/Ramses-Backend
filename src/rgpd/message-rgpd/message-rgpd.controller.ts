/* eslint-disable prettier/prettier */
import { Controller, Get, Post, ParseIntPipe, Param } from '@nestjs/common';
import { MessageRgpdService } from './message-rgpd.service';
import { UserService } from '../../modules/user/user.service';
import { RetourMessageModel } from './dto/retour-message.model';
import { RoleService } from 'src/modules/role/role.service';
import { Role } from '@prisma/client';
import { RoleService } from '../../modules/role/role.service';

@Controller('message-rgpd')
export class MessageRgpdController {
    constructor(
        private messageRgpdService: MessageRgpdService,
        private userService: UserService,
        private roleService: RoleService,
    ) {}

    @Get('message-normale-user/:userId')
    async getMessageForNormalUser(
        @Param('userId') userId: string,
    ): Promise<RetourMessageModel> {
        const role:Role = await this.roleService.getRoleByName('ADMIN');
        const admin = await this.userService.getAllUsersByRoleId(role.id);
        if (admin.length > 0) {
            return await this.messageRgpdService.getAllMessageByUserId(userId);
        } else {
            const retour: RetourMessageModel = {
                state: false,
                message:
                    "Le service support à l'aide aux utilisateurs n'est pas disponible",
                value: undefined,
            };
            return retour;
        }
    }

    @Post('send-message-by-user/:userId/:message')
    async sendMessageByNormalUser(
        @Param('userId') userId: string,
        @Param('message') message: string,
    ): Promise<RetourMessageModel> {
        return await this.messageRgpdService.sendMessageNotByAdmin(
            userId,
            message,
        );
    }

    @Post('send-message-by-admin/:adminId/:userId/:message')
    async sendMessageByAdmin(
        @Param('adminId') adminId: string,
        @Param('userId') userId: string,
        @Param('message') message: string,
    ): Promise<RetourMessageModel> {
        return await this.messageRgpdService.sendMessageByAdmin(
            adminId,
            userId,
            message,
        );
    }

    @Get('notif-message-for-user/:userId')
    async getHowManyMessageNotReadByUser(
        @Param('userId') userId: string,
    ): Promise<{ notif: number }> {
        try {
            return await this.messageRgpdService.getHowManyMessageNotReadForUser(
                userId,
            );
        } catch (error) {
            return { notif: 0 };
        }
    }

    @Get('notif-message-for-admin/:userId')
    async getHowManyMessageNotReadByAdmin(
        @Param('userId') userId: string,
    ): Promise<{ notif: number }> {
        try {
            return await this.messageRgpdService.getHowManyMessageNotReadForAdmin(
                userId,
            );
        } catch (error) {
            return { notif: 0 };
        }
    }

    @Post('notif-view-reset-for-user/:userId')
    async resetAllNotificationForUser(
        @Param('userId') userId: string,
    ): Promise<any> {
        return await this.messageRgpdService.resetNotifMessageForUser(userId);
    }

    @Post('notif-view-reset-for-admin/:userId')
    async resetAllNotificationForAdmin(
        @Param('userId') userId: string,
    ): Promise<any> {
        return await this.messageRgpdService.resetNotifMessageForAdmin(userId);
    }
}
