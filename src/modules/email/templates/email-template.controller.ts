import { Controller, Post, Get, Put, Delete, Body, Param, UseGuards, BadRequestException } from '@nestjs/common';
import { EmailTemplateService } from './email-template.service';
import { CreateEmailTemplateDto, UpdateEmailTemplateDto } from './email-template.dto';
import { AuthBlockGuard } from 'src/modules/common/guards/auth.block.guard';

@Controller('email-templates')
@UseGuards(AuthBlockGuard)
export class EmailTemplateController {
    constructor(private readonly emailTemplateService: EmailTemplateService) { }

    @Post()
    async create(@Body() createTemplateDto: CreateEmailTemplateDto) {
        return this.emailTemplateService.create(createTemplateDto);
    }

    @Get()
    async findAll() {
        return this.emailTemplateService.findAll();
    }

    @Get(':id')
    async findById(@Param('id') id: string) {
        return this.emailTemplateService.findById(parseInt(id));
    }

    @Get('name/:name')
    async findByName(@Param('name') name: string) {
        return this.emailTemplateService.findByName(name);
    }

    @Put(':id')
    async update(
        @Param('id') id: string,
        @Body() updateTemplateDto: UpdateEmailTemplateDto
    ) {
        return this.emailTemplateService.update(parseInt(id), updateTemplateDto);
    }

    @Delete(':id')
    async delete(@Param('id') id: string) {
        return this.emailTemplateService.delete(parseInt(id));
    }

    @Post('send/:name')
    async sendEmailWithTemplate(
        @Param('name') templateName: string,
        @Body() data: { userIds: string[], variables: Record<string, string>, isNotification?: boolean }
    ) {
        if (!data.userIds || data.userIds.length === 0) {
            throw new BadRequestException('Au moins un ID utilisateur doit être fourni');
        }
        
        return this.emailTemplateService.sendEmailWithTemplate(
            templateName,
            data.userIds,
            data.variables,
            data.isNotification || false
        );
    }

    @Post('schedule/:name')
    async scheduleEmailWithTemplate(
        @Param('name') templateName: string,
        @Body() data: {
            userIds: string[],
            variables: Record<string, string>,
            scheduledTime: string | number,
            isNotification?: boolean
        }
    ) {
        if (!data.userIds || data.userIds.length === 0) {
            throw new BadRequestException('Au moins un ID utilisateur doit être fourni');
        }
        
        const scheduledTime = typeof data.scheduledTime === 'string'
            ? new Date(data.scheduledTime)
            : data.scheduledTime;

        return this.emailTemplateService.scheduleEmailWithTemplate(
            templateName,
            data.userIds,
            data.variables,
            scheduledTime,
            data.isNotification || false
        );
    }

    @Post('schedule-minutes/:name')
    async scheduleEmailWithTemplateMinutes(
        @Param('name') templateName: string,
        @Body() data: {
            userIds: string[],
            variables: Record<string, string>,
            minutes: number,
            isNotification?: boolean
        }
    ) {
        if (!data.userIds || data.userIds.length === 0) {
            throw new BadRequestException('Au moins un ID utilisateur doit être fourni');
        }
        
        return this.emailTemplateService.scheduleEmailWithTemplateMinutes(
            templateName,
            data.userIds,
            data.variables,
            data.minutes,
            data.isNotification || false
        );
    }
}