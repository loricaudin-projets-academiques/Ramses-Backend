import { Test, TestingModule } from '@nestjs/testing';
import { MaquetteController } from './maquette.controller';

describe('MaquetteController', () => {
    let controller: MaquetteController;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [MaquetteController],
        }).compile();

        controller = module.get<MaquetteController>(MaquetteController);
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });
});
