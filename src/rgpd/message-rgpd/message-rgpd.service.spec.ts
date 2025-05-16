import { Test, TestingModule } from '@nestjs/testing';
import { MessageRgpdService } from './message-rgpd.service';

describe('MessageRgpdService', () => {
    let service: MessageRgpdService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [MessageRgpdService],
        }).compile();

        service = module.get<MessageRgpdService>(MessageRgpdService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });
});
