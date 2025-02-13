import { Module } from '@nestjs/common';
import { NoteService } from './note.service';
import { NoteController } from './note.controller';
import {PrismaModule} from "../../prisma/prisma.module";
import {UserService} from "../user/user.service";
import {GroupeService} from "../groupe/groupe.service";

@Module({
  imports: [PrismaModule],
  providers: [NoteService, UserService, GroupeService],
  controllers: [NoteController]
})
export class NoteModule {}
