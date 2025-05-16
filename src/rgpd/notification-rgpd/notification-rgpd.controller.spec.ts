import { Test, TestingModule } from '@nestjs/testing';
import { NotificationRgpdController } from './notification-rgpd.controller';

describe('NotificationRgpdController', () => {
    let controller: NotificationRgpdController;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [NotificationRgpdController],
        }).compile();

        controller = module.get<NotificationRgpdController>(
            NotificationRgpdController,
        );
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });
});
