import { Module } from '@nestjs/common';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';
import {UserService} from "../user/user.service";
import {NoteService} from "../note/note.service";
import {GroupeService} from "../group/groupe.service";
import {PrismaModule} from "../../prisma/prisma.module";
import {SecondRoleService} from "../second-role/second-role.service";
import {ResourceApogeeService} from "../resource-apogee/resource-apogee.service";
import {NotesReminderModule} from "../notes-reminder/notes-reminder.module";

@Module({
  imports: [PrismaModule, NotesReminderModule],
  providers: [AdminService, UserService, NoteService, GroupeService, SecondRoleService, ResourceApogeeService],
  controllers: [AdminController]
})
export class AdminModule {}
