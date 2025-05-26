import { Test, TestingModule } from '@nestjs/testing';
import { OldPersonalDataService } from './old-personal-data.service';

describe('OldPersonalDataService', () => {
    let service: OldPersonalDataService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [OldPersonalDataService],
        }).compile();

        service = module.get<OldPersonalDataService>(OldPersonalDataService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });
});
