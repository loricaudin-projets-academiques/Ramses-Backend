import {
  BadRequestException,
  Body,
  Controller, Delete, Param,
  Post,
  Put,
  Session,
  UnauthorizedException,
} from '@nestjs/common';
import { GroupeService } from './groupe.service';
import { Role } from '@prisma/client';
import { CreateGroupeDto } from './dto/create-groupe-dto';
import { UserService } from '../user/user.service';
import { UpdateGroupeDto } from './dto/update-groupe-dto';

@Controller('groupe')
export class GroupeController {

  constructor(
    private readonly groupeService: GroupeService,
    private readonly userService: UserService,
  ) {}

  @Post()
  async createGroupe(
    @Session() session: Record<string, any>,
    @Body() body: CreateGroupeDto,
  ) {
    const user = await this.userService.getUserWithSession(session);
    this.userService.checkPermissions(user, [
      {
        role: Role.ETUDIANT,
        httpException: UnauthorizedException,
        message: "Un étudiant n'a pas accès aux groupes."
      },
      {
        role: Role.PROFESSEUR,
        httpException: UnauthorizedException,
        message: "Un professeur n'a pas accès aux groupes."
      }
    ]);
    return this.groupeService.createGroupe(body);
  }
  @Put(':id')
  async updateGroupeById(
    @Session() session: Record<string, any>,
    @Param() id: string,
    @Body() body: UpdateGroupeDto
  ) {
    const user = await this.userService.getUserWithSession(session);
    this.userService.checkPermissions(user, [
      {
        role: Role.ETUDIANT,
        httpException: UnauthorizedException,
        message: "Un étudiant n'a pas accès aux groupes."
      },
      {
        role: Role.PROFESSEUR,
        httpException: UnauthorizedException,
        message: "Un professeur n'a pas accès aux groupes."
      }
    ]);
    if (!Number(id)) {
      throw new BadRequestException(`Invalid Group ID: ${id}`)
    }
    return this.groupeService.updateGroupeById(Number(id), body);
  }

  @Delete(':id')
  async deleteGroupeById(
    @Session() session: Record<string, any>,
    @Param('id') id: string
  ) {
    const user = await this.userService.getUserWithSession(session);
    this.userService.checkPermissions(user, [
      {
        role: Role.ETUDIANT,
        httpException: UnauthorizedException,
        message: "Un étudiant n'a pas accès aux groupes."
      },
      {
        role: Role.PROFESSEUR,
        httpException: UnauthorizedException,
        message: "Un professeur n'a pas accès aux groupes."
      }
    ]);
    if (!Number(id)) {
      throw new BadRequestException(`Invalid Group ID: ${id}`)
    }
    return this.groupeService.deleteGroupById(Number(id));
  }
}
