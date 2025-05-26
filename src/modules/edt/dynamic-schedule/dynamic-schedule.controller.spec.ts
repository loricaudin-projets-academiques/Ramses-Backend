import { Test, TestingModule } from '@nestjs/testing';
import { DynamicScheduleController } from './dynamic-schedule.controller';

describe('DynamicScheduleController', () => {
    let controller: DynamicScheduleController;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [DynamicScheduleController],
        }).compile();

        controller = module.get<DynamicScheduleController>(
            DynamicScheduleController,
        );
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });
});
