import { Test, TestingModule } from '@nestjs/testing';
import { PdfMailerController } from './pdf-mailer.controller';

describe('PdfMailerController', () => {
    let controller: PdfMailerController;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [PdfMailerController],
        }).compile();

        controller = module.get<PdfMailerController>(PdfMailerController);
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });
});
