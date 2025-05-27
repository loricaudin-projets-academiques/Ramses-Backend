import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaService } from './prisma/prisma.service';
import { PrismaModule } from './prisma/prisma.module';
import { UserModule } from './modules/user/user.module';
import { ConfigModule } from '@nestjs/config';
import { NoteModule } from './modules/note/note.module';
import { GroupeModule } from './modules/group/groupe.module';
import { AdminModule } from './modules/admin/admin.module';
import { RgpdModule } from './rgpd/rgpd.module';
import { EdtModule } from './modules/edt/edt.module';
import { InitModule } from './init/init.module';
import { Module } from '@nestjs/common';
import { MaquetteModule } from './modules/re/maquette/maquette.module';
import { PlanificationModule } from './modules/re/plannification/planification.module';
import { RessourceModule } from './modules/re/ressource/ressource.module';
import { OfferModule } from './modules/stag-alt/offer/offer.module';
import { PDFMailerModule } from './pdf-mailer/pdf-mailer.module';
import { ConsentModule } from './rgpd/consent/consent.module';
import { OldPersonalDataModule } from './rgpd/old-personal-data/old-personal-data.module';
import { AbsenceModule } from './modules/absence/absence.module';
import { DynamicScheduleService } from './modules/edt/dynamic-schedule/dynamic-schedule.service';
import { DynamicScheduleModule } from './modules/edt/dynamic-schedule/dynamic-schedule.module';
import { CompanyModule } from './modules/stag-alt/company/company.module';
import { CompanyCommentModule } from './modules/stag-alt/company-comments/company-comment.module';
import { SemesterModule } from './modules/semester/semester.module';
import { YearModule } from './modules/year/year.module';
import { MailModule } from './utils/mail.module';
import { EmailTemplateModule } from './modules/email/templates/email-template.module';
import { EmailModule } from './modules/email/email/email.module';
import { RoleModule } from './modules/role/role.module';
import { AccessModule } from './modules/access/access.module';
import { TicketModule } from './modules/edt/ticket/ticket.module';
import { StatistiquesModule } from './statistiques/statistiques.module';

import { NotesReminderModule } from './modules/notes-reminder/notes-reminder.module';
import { LogicielModule } from './modules/logiciel/logiciel.module';
import { AnalyseModule } from './modules/analyse/analyse.module';
@Module({
  imports: [
    RessourceModule,
    PlanificationModule,
    MaquetteModule,
    OldPersonalDataModule,
    ConsentModule,
    PrismaModule,
    UserModule,
    ConfigModule.forRoot({ isGlobal: true }),
    GroupeModule,
    NoteModule,
    AdminModule,
    RgpdModule,
    OfferModule,
    EdtModule,
    InitModule,
    AbsenceModule,
    PDFMailerModule,
    CompanyModule,
    CompanyCommentModule,
    SemesterModule,
    YearModule,
    DynamicScheduleModule,
    RoleModule,
    AccessModule,
    MailModule,
    EmailTemplateModule,
    EmailModule,
    NotesReminderModule,
    StatistiquesModule,
    LogicielModule,
    AnalyseModule,
  ],
  controllers: [AppController],
  providers: [AppService, PrismaService, DynamicScheduleService],
})

export class AppModule { }