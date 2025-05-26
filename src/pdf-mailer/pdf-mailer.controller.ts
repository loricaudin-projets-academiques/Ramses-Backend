import { Controller, Post, Body } from '@nestjs/common';
import { PDFMailerService } from './pdf-mailer.service';
import * as fs from 'fs';

@Controller('pdf-mailer')
export class PDFMailerController {
    constructor(private readonly pdfMailerService: PDFMailerService) {}

    @Post('send')
    async sendPdf(@Body() body: { studentId: number; staffId: number }) {
        const { studentId, staffId } = body;

        // Récupérer les données et envoyer l'e-mail (tout est géré par le service)
        const message = await this.pdfMailerService.handlePdfAndSendEmail(
            studentId,
            staffId,
        );

        return { message };
    }
    @Post('test-pdf')
    async testPdf(@Body() body: { studentId: number }) {
        const { studentId } = body;

        const student = this.pdfMailerService.getStudentById(studentId);
        const pdfBuffer = await this.pdfMailerService.generatePdf(student);

        // Écrire le PDF dans un fichier local
        fs.writeFileSync('test-output.pdf', pdfBuffer);
        console.log('PDF écrit dans test-output.pdf.');

        return { message: 'PDF généré et enregistré localement.' };
    }
}
