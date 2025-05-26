import { Test, TestingModule } from '@nestjs/testing';
import { NotificationRgpdService } from './notification-rgpd.service';

describe('NotificationRgpdService', () => {
    let service: NotificationRgpdService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [NotificationRgpdService],
        }).compile();

        service = module.get<NotificationRgpdService>(NotificationRgpdService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });
});
