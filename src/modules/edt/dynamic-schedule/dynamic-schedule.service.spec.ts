import { Test, TestingModule } from '@nestjs/testing';
import { DynamicScheduleService } from './dynamic-schedule.service';

describe('DynamicScheduleService', () => {
    let service: DynamicScheduleService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [DynamicScheduleService],
        }).compile();

        service = module.get<DynamicScheduleService>(DynamicScheduleService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });
});
