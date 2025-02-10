import { Module } from '@nestjs/common';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';
import {UserService} from "../user/user.service";
import {NoteService} from "../note/note.service";
import {GroupeService} from "../groupe/groupe.service";
import {PrismaModule} from "../../prisma/prisma.module";
import {SecondRoleService} from "../second-role/second-role.service";

@Module({
  imports: [PrismaModule],
  providers: [AdminService, UserService, NoteService, GroupeService, SecondRoleService],
  controllers: [AdminController]
})
export class AdminModule {}
