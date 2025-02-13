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
import { EdtModule } from './edt/edt.module';
import { InitModule } from './init/init.module';
import { ConsentModule } from './rgpd/consent/consent.module';
import { OldPersonalDataModule } from './rgpd/old-personal-data/old-personal-data.module';

@Module({
  imports: [PrismaModule, UserModule, OldPersonalDataModule, ConsentModule, ConfigModule.forRoot({ isGlobal: true }), GroupeModule, NoteModule, AdminModule, RgpdModule, SecondRoleModule, EdtModule, InitModule],
  controllers: [AppController],
  providers: [AppService, PrismaService, SecondRoleService],
})

export class AppModule { }