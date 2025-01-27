import { Module } from '@nestjs/common';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';
import {UserService} from "../user/user.service";
import {NoteService} from "../note/note.service";
import {GroupeService} from "../groupe/groupe.service";
import {PrismaModule} from "../../prisma/prisma.module";

@Module({
  imports: [PrismaModule],
  providers: [AdminService, UserService, NoteService, GroupeService],
  controllers: [AdminController]
})
export class AdminModule {}
