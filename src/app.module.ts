import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaService } from './prisma/prisma.service';
import { PrismaModule } from './prisma/prisma.module';
import { UserModule } from './user/user.module';
import { ConfigModule } from '@nestjs/config';
import {AuthModule} from "./user/auth/auth.module";
import { NoteModule } from './note/note.module';
import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';

@Module({
  imports: [PrismaModule, UserModule, ConfigModule.forRoot({ isGlobal: true }), AuthModule, NoteModule],
  controllers: [AppController],
  providers: [AppService, PrismaService],
})
export class AppModule {
  // configure(consumer: MiddlewareConsumer) {
  //   consumer.apply(CorsMiddleware).forRoutes('*');
  // }
}
