import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaService } from './prisma/prisma.service';
import { PrismaModule } from './prisma/prisma.module';
import { UserModule } from './modules/user/user.module';
import { ConfigModule } from '@nestjs/config';
import { NoteModule } from './modules/note/note.module';
import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import * as compression from 'compression';
import { MaquetteModule } from './modules/re/maquette/maquette.module';
import { RessourceModule } from './modules/re/ressource/ressource.module';
import { AffectationModule } from './modules/re/affectation/affectation.module';
import { PlanificationModule } from './modules/re/plannification/planification.module';

@Module({
 imports: [
   PrismaModule,
   UserModule, 
   ConfigModule.forRoot({ isGlobal: true }),
   NoteModule,
   MaquetteModule,
   RessourceModule,
   AffectationModule, 
   PlanificationModule
 ],
 controllers: [AppController],
 providers: [AppService, PrismaService],
})
export class AppModule implements NestModule {
 configure(consumer: MiddlewareConsumer) {
   consumer
     .apply(compression())
     .forRoutes('*');
 }
}