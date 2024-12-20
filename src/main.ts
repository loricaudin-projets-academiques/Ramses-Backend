import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as session from 'express-session';
import {ConfigService} from "@nestjs/config";
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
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
    app.enableCors({
        origin: ['http://localhost:4200'], // Supprimez app.get<ConfigService>(ConfigService).get('CAS_URL')
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'Cookie'], // Ajoutez 'Cookie'
    });

    await app.listen(3000);
}
bootstrap();
