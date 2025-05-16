import { Test, TestingModule } from '@nestjs/testing';
import { OldPersonalDataController } from './old-personal-data.controller';

describe('OldPersonalDataController', () => {
    let controller: OldPersonalDataController;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [OldPersonalDataController],
        }).compile();

        controller = module.get<OldPersonalDataController>(
            OldPersonalDataController,
        );
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });
});
