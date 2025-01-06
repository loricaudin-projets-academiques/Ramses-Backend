import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaService } from './prisma/prisma.service';
import { PrismaModule } from './prisma/prisma.module';
import { UserModule } from './user/user.module';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './user/auth/auth.module';
import { EnseignantModule } from './re/enseignant/enseignant.module';
import { MaquetteModule } from './re/maquette/maquette.module';
import { AffectationModule } from './re/affectation/affectation.module';
import { HoraireModule } from './re/horaire/horaire.module';

@Module({
  imports: [PrismaModule, UserModule, ConfigModule.forRoot({ isGlobal: true }), AuthModule, EnseignantModule, MaquetteModule, AffectationModule, HoraireModule],
  controllers: [AppController],
  providers: [AppService, PrismaService],
})
export class AppModule {}
