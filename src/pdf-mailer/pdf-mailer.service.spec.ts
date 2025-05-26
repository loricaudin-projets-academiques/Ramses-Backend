import { Test, TestingModule } from '@nestjs/testing';
import { PDFMailerService } from './pdf-mailer.service';

describe('PdfMailerService', () => {
    let service: PDFMailerService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [PDFMailerService],
        }).compile();

        service = module.get<PDFMailerService>(PDFMailerService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });
});
