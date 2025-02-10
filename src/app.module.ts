import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaService } from './prisma/prisma.service';
import { PrismaModule } from './prisma/prisma.module';
import { UserModule } from './modules/user/user.module';
import { ConfigModule } from '@nestjs/config';
import { NoteModule } from './modules/note/note.module';
import { Module } from '@nestjs/common';
import { GroupeModule } from './modules/groupe/groupe.module';
import { AdminModule } from './modules/admin/admin.module';
import { RgpdModule } from './rgpd/rgpd.module';
import { SecondRoleService } from './modules/second-role/second-role.service';
import { SecondRoleModule } from './modules/second-role/second-role.module';
import { OfferModule } from './modules/offer/offer.module';

@Module({
  imports: [PrismaModule, UserModule, ConfigModule.forRoot({ isGlobal: true }), NoteModule, GroupeModule, AdminModule, RgpdModule, SecondRoleModule, OfferModule],
  controllers: [AppController],
  providers: [AppService, PrismaService, SecondRoleService],
})

export class AppModule { }