import { Controller, Delete, Post, Get } from '@nestjs/common';
import { InitService } from './init.service';

@Controller('init')
export class InitController {
    constructor(private readonly initService: InitService) {}

    @Post()
    async init() {
        try {
            await this.initService.init();
            return { message: 'Données initialisées avec succès' };
        } catch (error: any) {
            throw new Error(error);
        }
    }

    @Delete()
    async delete() {
        try {
            this.initService.delete();
            return { message: 'Données supprimées avec succès' };
        } catch (error: any) {
            throw new Error();
        }
    }
}
