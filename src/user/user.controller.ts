import {BadRequestException, Body, Controller, Delete, Get, NotFoundException, Param, Post, Query, Req, Session, UnauthorizedException} from '@nestjs/common';
import {UserService} from "./user.service";
import {Role, User} from "@prisma/client";
import {Request} from "express";
import { CreateUserDTO } from './dto/create-user-dto';
import { EditUserDTO } from './dto/update-user-dto';

@Controller('user')
export class UserController {
    constructor(private readonly userService: UserService) {}

    /**
     * Permet d'obtenir une liste d'utilisateurs selon plusieurs paramètres: 
     * Groupe, Role, et quantité à récupérer
     * @param query La liste des paramètres
     * @param {string} query.role - (Optional) Le rôle de l'utilisateur (TEACHER, STUDENT, etc...)
     * @param {string} query.groupId - (Optional) L'identifiant interne du groupe (écrit sous forme d'entier)
     * @param {string} query.take - (Optional) Le nombre d'utilisateurs à récupérer. 20 par défaut
     * @returns Un Promise de liste d'utilisateurs
     */
    @Get('users/get-many')
    async getUsersFiltered(@Query() query: { role?: string; groupId?: string, take?: string; }): Promise<User[] | null> {
        let take = 20; // 20 take par défaut
        let role: Role;
        let groupId: number;
        // Check role
        if(query.role !== undefined) {
            role = Role[query.role.toUpperCase() as keyof typeof Role];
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

    @Get('user/:id/show')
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
    async editUserInfo(
        @Session() session: Record<string, any>,
        @Param('id') id: string,
        @Body() updateUserDTO: EditUserDTO
    ) {

        const currentUser = await this.userService.getUserWithSession(session);
        this.userService.checkPermissions(currentUser, [{
            role:Role.ETUDIANT,
            httpException: UnauthorizedException,
            message: "Un étudiant ne peut pas modifier un user."
        },
        {
            role: Role.PROFESSEUR,
            httpException: UnauthorizedException,
            message: "Un professeur ne peut pas modifier un user."
        }]);
        if (updateUserDTO.groupId !== undefined) {
            this.userService.editUserGroup(Number(id), updateUserDTO.groupId)
        }

        if (updateUserDTO.role !== undefined) {
            // Hack de merde, censé être un rôle dans le DTO sauf que le body le passe en string car c'est du JSON
            const remapped = Role[updateUserDTO.role.toUpperCase() as keyof typeof Role];
            if (remapped !== undefined) {
                this.userService.editUserRole(Number(id), remapped);   
            }
        }
    }


    @Post('user/add')
    async createUser(@Body() createUserDto: CreateUserDTO) {
        const validRole = Role[createUserDto.role.toUpperCase() as keyof typeof Role];

        if (!validRole) {
            throw new BadRequestException(`Invalid role: ${createUserDto.role}`);
        }

        return this.userService.createUser(createUserDto)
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
        @Body() body: Partial<{
            casId: string;
            name: string;
            email: string;
            role: string;
        }>,
    ){
        let user = await this.userService.getUserByCasId(body.casId);
        if (user == null) {
            user = await this.userService.createUser({
                casId: body.casId,
                name: body.name,
                email: body.email,
                role: this.userService.getRoleFromAffiliation(body.role)
            })
        }
        session.casId = body.casId
        return user
    }

    @Delete('/session_remove')
    async removeCurrentUserSession(
        @Session() session: Record<string, any>
    ) {
        await this.userService.removeUserSession(session)
    }
}
