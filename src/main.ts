import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ExpressAdapter } from '@nestjs/platform-express';
import { INestApplication } from '@nestjs/common';
import express, { Express } from 'express';
import * as session from 'express-session';
import { ConfigService } from '@nestjs/config';
import { VercelRequest, VercelResponse } from '@vercel/node';

let app: Express | null = null;

async function getApp(): Promise<Express> {
    if (app) {
        return app;
    }

    // Créer l'instance Express
    const expressInstance = express();

    // Créer l'adaptateur NestJS
    const adapter = new ExpressAdapter(expressInstance);

    // Créer l'application NestJS
    const nestApp: INestApplication = await NestFactory.create(AppModule, adapter, {
        logger: process.env.NODE_ENV === 'production' ? ['error', 'warn'] : ['log', 'error', 'warn'],
    });

    // Configuration CORS
    nestApp.enableCors({
        origin: ['http://localhost:4200', 'https://cas.univ-lyon1.fr'],
        methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
        credentials: true,
        allowedHeaders: ['Content-Type', 'Authorization', 'Cookie'],
        exposedHeaders: ['Set-Cookie'],
    });

    // Configuration des sessions
    nestApp.use(
        session({
            cookie: {
                maxAge: 24 * 60 * 60 * 1000,
                secure: process.env.NODE_ENV === 'production',
                sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
            },
            secret: process.env.SESSION_SECRET || 'fallback-secret',
            resave: false,
            saveUninitialized: false,
        })
    );

    // Initialiser l'application NestJS
    await nestApp.init();

    // Stocker l'instance Express
    app = expressInstance;
    return app;
}

// Handler pour Vercel
export default async (req: VercelRequest, res: VercelResponse) => {
    const expressApp = await getApp();
    return expressApp(req, res);
};

// Pour le développement local
if (process.env.NODE_ENV !== 'production' && require.main === module) {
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
                secret: process.env.SESSION_SECRET || 'dev-secret',
                resave: false,
                saveUninitialized: false,
            })
        );

        await app.listen(3000);
        console.log('Application is running on: http://localhost:3000');
    }

    bootstrap().catch(err => {
        console.error('Error starting server:', err);
        process.exit(1);
    });
}