import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaService } from './prisma/prisma.service';
import { PrismaModule } from './prisma/prisma.module';
import { UserModule } from './modules/user/user.module';
import { ConfigModule } from '@nestjs/config';
import { NoteModule } from './modules/note/note.module';
import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { GroupeModule } from './modules/groupe/groupe.module';
import { AdminModule } from './modules/admin/admin.module';

@Module({
  imports: [PrismaModule, UserModule, ConfigModule.forRoot({ isGlobal: true }), NoteModule, GroupeModule, AdminModule],
  controllers: [AppController],
  providers: [AppService, PrismaService],
})
export class AppModule {
  // configure(consumer: MiddlewareConsumer) {
  //   consumer.apply(CorsMiddleware).forRoutes('*');
  // }
}
