import { Test, TestingModule } from '@nestjs/testing';
import { RgpdLogService } from './rgpd-log.service';

describe('RgpdLogService', () => {
    let service: RgpdLogService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [RgpdLogService],
        }).compile();

        service = module.get<RgpdLogService>(RgpdLogService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });
});
