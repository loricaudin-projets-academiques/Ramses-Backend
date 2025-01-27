import {Controller, Get, Session, UnauthorizedException} from '@nestjs/common';
import {Role} from "@prisma/client";
import {UserService} from "../user/user.service";
import {NoteService} from "../note/note.service";

@Controller('admin')
export class AdminController {

    constructor(
        private readonly userService: UserService,
        private readonly noteService: NoteService
    ) {
    }

    @Get('notes')
    async getNotesAdmin(@Session() session: Record<string, any>,) {
        const user = await this.userService.getUserWithSession(session);
        this.userService.checkPermissions(user, [
            {
                role:Role.ETUDIANT,
                httpException: UnauthorizedException,
                message: "Un étudiant n'a pas accès aux notes."
            },
            {
                role: Role.PROFESSEUR,
                httpException: UnauthorizedException,
                message: "Un professeur n'a pas accès à l'espace admin."
            },
            {
                role: Role.STAFF,
                httpException: UnauthorizedException,
                message: "Un membre du staff n'a pas accès à l'espace admin."
            }
        ]);
        return this.noteService.getAllNotes();
    }

    @Get('users')
    async getUsersAdmin(@Session() session: Record<string, any>,) {
        const user = await this.userService.getUserWithSession(session);
        this.userService.checkPermissions(user, [
            {
                role:Role.ETUDIANT,
                httpException: UnauthorizedException,
                message: "Un étudiant n'a pas accès aux notes."
            },
            {
                role: Role.PROFESSEUR,
                httpException: UnauthorizedException,
                message: "Un professeur n'a pas accès à l'espace admin."
            },
            {
                role: Role.STAFF,
                httpException: UnauthorizedException,
                message: "Un membre du staff n'a pas accès à l'espace admin."
            }
        ]);
        return this.userService.getAllUsers();
    }


}
