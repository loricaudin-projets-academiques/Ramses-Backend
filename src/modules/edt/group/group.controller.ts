import { Body, Controller, Get, Param, Post, Put, Query } from '@nestjs/common';
import { UpdateGroupDto } from './dto/update-group.dto';
import { CreateGroupDto } from './dto/create-group.dto';
import { GroupService } from './group.service';

@Controller('groups')
export class GroupController {
    constructor(private readonly groupService: GroupService) {}

    @Post()
    create(@Body() dto: CreateGroupDto) {
        return this.groupService.createGroup(dto);
    }

    @Get()
    getAll(@Query('includeArchived') includeArchived?: string) {
        const includeArchivedBool = includeArchived === 'true';
        return this.groupService.getAllGroups(includeArchivedBool);
    }

    @Get(':id')
    getOne(@Param('id') id: number) {
        return this.groupService.getGroupById(+id);
    }

    @Put(':id')
    update(@Param('id') id: number, @Body() dto: UpdateGroupDto) {
        return this.groupService.updateGroup(+id, dto);
    }

    @Put(':id/archive')
    archive(@Param('id') id: number) {
        return this.groupService.archiveGroup(+id);
    }
}
