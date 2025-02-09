import { Controller, Get, Post, ParseIntPipe, Param } from '@nestjs/common';
import { MessageRgpdService } from './message-rgpd.service';
import { UserService } from 'src/modules/user/user.service';
import { RetourMessageModel } from './dto/retour-message.model';
import { unescape } from 'querystring';

@Controller('message-rgpd')
export class MessageRgpdController {

    constructor(private messageRgpdService: MessageRgpdService,
        private userService: UserService
    ) { }

    @Get('message-normale-user/:userId')
    async getMessageForNormalUser(@Param('userId', ParseIntPipe) userId: number): Promise<RetourMessageModel> {
        const admin = await this.userService.getAllUserAdmin();
        if (admin.length > 0) {
            return await this.messageRgpdService.getAllMessageByUserId(userId);
        } else {
            const retour: RetourMessageModel = {
                state: false,
                message: "Le service support à l'aide aux utilisateurs n'est pas disponible",
                value: undefined
            }
            return retour;
        }
    }

    @Post('send-message/:userId/:message')
    async sendMessageByNormalUser(
        @Param('userId', ParseIntPipe) userId: number,
        @Param('message') message: string
    ): Promise<RetourMessageModel> {
        return await this.messageRgpdService.sendMessageNotByAdmin(userId, message);
    }

}
