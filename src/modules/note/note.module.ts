import { Module } from '@nestjs/common';
import { NoteService } from './note.service';
import { NoteController } from './note.controller';
import {PrismaModule} from "../../prisma/prisma.module";
import {UserService} from "../user/user.service";
import {GroupeService} from "../group/groupe.service";
import {StudyReportService} from "./studyReport.service";
import {MailModule} from "../../utils/mail.module";

@Module({
  imports: [PrismaModule, MailModule],
  providers: [NoteService, UserService, GroupeService, StudyReportService],
  controllers: [NoteController]
})
export class NoteModule {}
