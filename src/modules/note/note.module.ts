import { Module } from '@nestjs/common';
import { NoteService } from './note.service';
import { NoteController } from './note.controller';
import {PrismaModule} from "../../prisma/prisma.module";
import {UserService} from "../user/user.service";

@Module({
  imports: [PrismaModule],
  providers: [NoteService, UserService],
  controllers: [NoteController]
})
export class NoteModule {}
