import { Test, TestingModule } from '@nestjs/testing';
import { MessageRgpdController } from './message-rgpd.controller';

describe('MessageRgpdController', () => {
    let controller: MessageRgpdController;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [MessageRgpdController],
        }).compile();

        controller = module.get<MessageRgpdController>(MessageRgpdController);
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });
});
