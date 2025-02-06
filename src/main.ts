import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as session from 'express-session';
import { ConfigService } from "@nestjs/config";
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Ajouter cette ligne
  app.setGlobalPrefix('api');
  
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
    origin: ['http://localhost:4200'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Cookie'],
  });

  // Déplacer la validation pipe avant le listen
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    })
  );

  await app.listen(3000);
};

bootstrap();