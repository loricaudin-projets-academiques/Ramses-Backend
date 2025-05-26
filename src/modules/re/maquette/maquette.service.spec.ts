import { Test, TestingModule } from '@nestjs/testing';
import { MaquetteService } from './maquette.service';

describe('MaquetteService', () => {
    let service: MaquetteService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [MaquetteService],
        }).compile();

        service = module.get<MaquetteService>(MaquetteService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });
});
