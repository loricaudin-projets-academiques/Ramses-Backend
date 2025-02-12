import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaService } from './prisma/prisma.service';
import { PrismaModule } from './prisma/prisma.module';
import { UserModule } from './modules/user/user.module';
import { ConfigModule } from '@nestjs/config';
import { NoteModule } from './modules/note/note.module';
import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { MaquetteModule } from './modules/re/maquette/maquette.module';
import { PlanificationModule } from './modules/re/plannification/planification.module';
import { RessourceModule } from './modules/re/ressource/ressource.module';

@Module({
  imports: [RessourceModule,PlanificationModule,PrismaModule, MaquetteModule,UserModule, ConfigModule.forRoot({ isGlobal: true }), NoteModule],
  controllers: [AppController],
  providers: [AppService, PrismaService],
})
export class AppModule {
  // configure(consumer: MiddlewareConsumer) {
  //   consumer.apply(CorsMiddleware).forRoutes('*');
  // }
}
