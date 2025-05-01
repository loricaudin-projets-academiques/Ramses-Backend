import { Controller, Get, Post } from "@nestjs/common";
import { InitService } from "./init.service";

@Controller('init')
export class InitController {
  constructor(private readonly initService: InitService) {}

  @Post()
  async init() {
    try {
      this.initService.init();
      return { message: 'Données initialisées avec succès' };
    } catch (error: any) {
      throw new Error(error);
    }
  }
}
