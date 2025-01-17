import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as session from 'express-session';
import {ConfigService} from "@nestjs/config";
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({
    origin: '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });
  
  app.use(
      session({
        cookie: {
          maxAge: 24 * 60 * 60 * 1000,
        },
        secret: app.get<ConfigService>(ConfigService).get('SESSION_SECRET'),
        resave: false,
        saveUninitialized: false,
      }),
  );

  await app.listen(3000);
}
bootstrap();
