import {
    BadRequestException,
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Post,
    Put,
    Session,
    UnauthorizedException,
    UseGuards,
} from '@nestjs/common';
import { GroupeService } from './groupe.service';
import { CreateGroupeDto } from './dto/create-groupe-dto';
import { UpdateGroupeDto } from './dto/update-groupe-dto';
import { UserService } from '../user/user.service';
import { AuthBlockGuard } from '../common/guards/auth.block.guard';
import { Role } from '@prisma/client';

@Controller('groupe')
@UseGuards(AuthBlockGuard)
export class GroupeController {
    constructor(
        private readonly groupeService: GroupeService,
        private readonly userService: UserService,
    ) {}

    @Get(':id/details')
    async getGroupe(
        @Session() session: Record<string, any>,
        @Param('id') id: string,
    ) {
        const user = await this.userService.getUserWithSession(session);
        if (!user) {
            return null;
        }
        // this.userService.checkPermissions(user, [
        //   {
        //     roleToDenied: Role.STUDENT,
        //     httpException: UnauthorizedException,
        //     message: "Un étudiant n'a pas accès aux groupes."
        //   }
        // ]);
        // TODO : eliott
        if (!Number(id)) {
            throw new BadRequestException(`Invalid Group ID: ${id}`);
        }
        return this.groupeService.getGroupeById(Number(id));
    }

    @Get('all-groups')
    async getAllGroupes(@Session() session: Record<string, any>) {
        // const user = await this.userService.getUserWithSession(session);
        // if (!user) {
        //   return null;
        // }
        // await this.groupeService.checkPermission(user);

        return this.groupeService.getAllGroupes();
    }

    @Post()
    async createGroupe(
        @Session() session: Record<string, any>,
        @Body() body: CreateGroupeDto,
    ) {
        const user = await this.userService.getUserWithSession(session);
        if (!user) {
            return null;
        }
        // await this.groupeService.checkPermission(user);
        // TODO : eliott
        return this.groupeService.createGroupe(body);
    }
    @Put(':id')
    async updateGroupeById(
        @Session() session: Record<string, any>,
        @Param('id') id: string,
        @Body() body: UpdateGroupeDto,
    ) {
        const user = await this.userService.getUserWithSession(session);
        if (!user) {
            return null;
        }
        // await this.groupeService.checkPermission(user);
        // TODO : eliott
        if (!Number(id)) {
            throw new BadRequestException(`Invalid Group ID: ${id}`);
        }
        return this.groupeService.updateGroupeById(Number(id), body);
    }

    // await this.groupeService.checkPermission(user);
    //   if (!Number(id)) {
    //     throw new BadRequestException(`Invalid Group ID: ${id}`)
    //   }
    //   return this.groupeService.updateGroupeById(Number(id), body);
    // }

    @Delete(':id')
    async deleteGroupeById(
        @Session() session: Record<string, any>,
        @Param('id') id: string,
    ) {
        const user = await this.userService.getUserWithSession(session);
        if (!user) {
            throw new UnauthorizedException(`Vous n'êtes plus connecté`);
        }
        // await this.groupeService.checkPermission(user);
        // TODO : eliott
        if (!Number(id)) {
            throw new BadRequestException(`Invalid Group ID: ${id}`);
        }
        return this.groupeService.deleteGroupById(Number(id));
    }

    @Get(':id/courseName')
    async getCourseByGroupId(
        @Session() session: Record<string, any>,
        @Param('id') id: string,
    ) {
        return this.groupeService.getCourseNamesByGroup(Number(id));
    }
}
