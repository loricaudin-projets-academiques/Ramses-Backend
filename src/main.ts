import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as session from 'express-session';
import { ConfigService } from '@nestjs/config';
async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    app.enableCors({
        origin: ['http://localhost:4200', 'https://cas.univ-lyon1.fr'],
        methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
        credentials: true,
        allowedHeaders: ['Content-Type', 'Authorization', 'Cookie'],
        exposedHeaders: ['Set-Cookie'],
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
