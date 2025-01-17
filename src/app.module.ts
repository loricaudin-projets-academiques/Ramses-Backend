import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaService } from './prisma/prisma.service';
import { PrismaModule } from './prisma/prisma.module';
import { UserModule } from './modules/user/user.module';
import { ConfigModule } from '@nestjs/config';
import { EnseignantModule } from './re/enseignant/enseignant.module';
import { MaquetteModule } from './re/maquette/maquette.module';
import { AffectationModule } from './re/affectation/affectation.module';
import { HoraireModule } from './re/horaire/horaire.module';
import { CoursModule } from './re/cours/cours.module';
import { NoteModule } from './modules/note/note.module';
import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';

@Module({
  imports: [PrismaModule, UserModule, ConfigModule.forRoot({ isGlobal: true }), NoteModule,CoursModule, EnseignantModule, MaquetteModule, AffectationModule, HoraireModule],
  controllers: [AppController],
  providers: [AppService, PrismaService],
})
export class AppModule {
  // configure(consumer: MiddlewareConsumer) {
  //   consumer.apply(CorsMiddleware).forRoutes('*');
  // }
}
