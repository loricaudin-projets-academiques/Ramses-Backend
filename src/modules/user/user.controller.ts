import {
    BadRequestException,
    Body,
    Controller,
    Delete,
    Get,
    NotFoundException,
    Param,
    Post,
    Put,
    Query,
    Req,
    Session,
    UnauthorizedException,
    UseGuards,
} from '@nestjs/common';
import { Role, User, UserRole } from "@prisma/client";
import { AuthBlockGuard } from '../common/guards/auth.block.guard';
import { UpdateGroupeDto } from "../group/dto/update-groupe-dto";
import { CreateUserDTO } from './dto/create-user-dto';
import { EditUserDTO } from './dto/update-user-dto';
import { UserService } from "./user.service";

@Controller('user')
export class UserController {
    constructor(private readonly userService: UserService) {}

    /**
     * Permet d'obtenir une liste d'utilisateurs selon plusieurs paramètres:
     * Groupe, Role, et quantité à récupérer
     * @param query La liste des paramètres
     * @param {string} query.role - (Optional) Les rôles de l'utilisateur
     * @param {string} query.groupId - (Optional) L'identifiant interne du groupe (écrit sous forme d'entier)
     * @param {string} query.take - (Optional) Le nombre d'utilisateurs à récupérer. 20 par défaut
     * @returns Un Promise de liste d'utilisateurs
     */
    @Get('users/get-many')
    async getUsersFiltered(@Query() query: { role?: [string]; groupId?: string, take?: string; }): Promise<User[] | null> {
        let take = 20; // 20 take par défaut
        let role: [Role];
        let groupId: number;
        // Check role
        if (query.role !== undefined) {
            for (const role of query.role) {
                
            }
            role = this.userService.getRoleFromAffiliation(query.role);
            if (!role) {
                throw new BadRequestException(`Invalid role: ${query.role}`);
            }
        }

        //Check group
        if(query.groupId !== undefined) {
            groupId = Number(query.groupId);
            if (!groupId) {
                throw new BadRequestException(`Invalid group ID: ${query.groupId}`);
            }
        }

        if(Number(query.take)) {
            take = Number(query.take);
        }

        return this.userService.getUsersFilter(role, groupId, take)
    }

    @Get(':role')
    async getUsers(@Param('role') role: Role): Promise<User[]> {
      if (role) {
        return this.userService.getUsersByRole(role);
      }
      return this.userService.getAllUsers();
    }
  

    @Get(':id/show')
    async getUserById(@Param('id') id: string) {
        const convertedId = Number(id);

        if (!convertedId) {
            throw new BadRequestException(`Invalid User ID: ${convertedId}`)
        }

        const result = await this.userService.getUserById(Number(id));

        if(!result) {
            throw new NotFoundException(`User not found. ID: ${id}`);
        }

        return result;
    }

    @Post('user/:id/edit')
    @UseGuards(AuthBlockGuard)
    async editUserInfo(
        @Session() session: Record<string, any>,
        @Param('id') id: string,
        @Body() updateUserDTO: EditUserDTO
    ) {

        const currentUser = await this.userService.getUserWithSession(session);
        this.userService.checkPermissions(currentUser, [{
            roleToDenied:Role.STUDENT,
            httpException: UnauthorizedException,
            message: "Un étudiant ne peut pas modifier un user."
        },
        {
            roleToDenied: Role.TEACHER,
            httpException: UnauthorizedException,
            message: "Un professeur ne peut pas modifier un user."
        }]);
        if (updateUserDTO.groupId !== undefined) {
            await this.userService.editUserGroup(Number(id), updateUserDTO.groupId)
        }

        if (updateUserDTO.role !== undefined) {
            // Hack de merde, censé être un rôle dans le DTO sauf que le body le passe en string car c'est du JSON
            const remapped = this.userService.getRoleFromAffiliation(updateUserDTO.role);
            if (remapped !== undefined) {
                await this.userService.editUserRole(Number(id), remapped);
            }
        }
    }

    @Get('/session')
    async getCurrentUser(
        @Session() session: Record<string, any>,
    ) {
        return this.userService.getUserWithSession(session);
    }

    @Post('/getorcreate')
    async getOrCreateUser(
        @Session() session: Record<string, any>,
        @Body() body: CreateUserDTO,
    ){
        session.casId = body.casId
        let user = await this.userService.getUserByCasId(body.casId);
        if (user == null) {
            user = await this.userService.createUser({
                casId: body.casId,
                firstName: body.firstName,
                lastName: body.lastName,
                email: body.email,
                role: this.userService.getRoleFromAffiliation(body.role)
            })
        }
        return user
    }

    @Delete('/session_remove')
    async removeCurrentUserSession(
        @Session() session: Record<string, any>
    ) {
        await this.userService.removeUserSession(session)
    }


    @Put(':id')
    async updateUserProfileDescription(@Param('id') id: string, @Body() updateUserDto: EditUserDTO): Promise<User>{
        const user = this.userService.updateUserProfileDescription(Number(id), updateUserDto.profileDescription)

        return user;
    }
}
