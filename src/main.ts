import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as session from 'express-session';
import { ConfigService } from "@nestjs/config";
import { ValidationPipe } from '@nestjs/common';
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
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Cookie'], // Ajoutez 'Cookie'
});
  await app.listen(3000);

  // Active la validation globale avec class-validator
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Supprime les champs non définis dans les DTO
      forbidNonWhitelisted: true, // Rejette les champs non définis
      transform: true, // Transforme les types des champs
    }));

};
bootstrap();
