import { Test, TestingModule } from '@nestjs/testing';
import { RgpdLogController } from './rgpd-log.controller';

describe('RgpdLogController', () => {
    let controller: RgpdLogController;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [RgpdLogController],
        }).compile();

        controller = module.get<RgpdLogController>(RgpdLogController);
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });
});
