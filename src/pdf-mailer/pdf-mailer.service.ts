import { Injectable, NotFoundException } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import * as fs from 'fs';
import { PDFDocument, rgb } from 'pdf-lib';
import { delay } from '../utils/delay'; // Import de la fonction delay

@Injectable()
export class PDFMailerService {
    private loadJson(filePath: string): any[] {
        const rawData = fs.readFileSync(filePath, 'utf8');
        return JSON.parse(rawData);
    }

    getStudentById(id: number): any {
        const students = this.loadJson('../../data/students.json');
        const student = students.find((s) => s.id === id);
        if (!student) {
            throw new NotFoundException(`Étudiant avec l'ID ${id} non trouvé.`);
        }
        return student;
    }

    getStaffById(id: number): any {
        const staff = this.loadJson('../data/staff.json');
        const staffMember = staff.find((s) => s.id === id);
        if (!staffMember) {
            throw new NotFoundException(`Staff avec l'ID ${id} non trouvé.`);
        }
        return staffMember;
    }

    async generatePdf(student: any): Promise<Buffer> {
        const pdfDoc = await PDFDocument.create();
        const page = pdfDoc.addPage([595.28, 841.89]); // A4 size

        const titleFontSize = 16;
        const normalFontSize = 12;
        const smallFontSize = 10;
        let currentY = 800;

        // Titre principal
        page.drawText('Fiche Avis Poursuite d’Études', {
            x: 50,
            y: currentY,
            size: titleFontSize,
            color: rgb(0, 0, 0),
        });
        currentY -= 20;
        page.drawText(`Promotion : ${student.student.promotion}`, {
            x: 50,
            y: currentY,
            size: normalFontSize,
        });
        currentY -= 20;
        page.drawText('Département Informatique, IUT Lyon 1 - Site Doua', {
            x: 50,
            y: currentY,
            size: normalFontSize,
        });

        // Informations de l'étudiant
        currentY -= 40;
        page.drawText(
            `NOM – Prénom : ${student.student.name} ${student.student.firstName}`,
            { x: 50, y: currentY, size: normalFontSize },
        );
        currentY -= 20;
        page.drawText(
            `Apprentissage : BUT1 ${student.student.apprenticeship.BUT1}, BUT2 ${student.student.apprenticeship.BUT2}, BUT3 ${student.student.apprenticeship.BUT3}`,
            { x: 50, y: currentY, size: normalFontSize },
        );

        // Parcours d'études
        currentY -= 20;
        page.drawText(`Parcours d’études :`, {
            x: 50,
            y: currentY,
            size: normalFontSize,
        });
        currentY -= 15;
        student.student.pathways.forEach((pathway: string) => {
            page.drawText(`- ${pathway}`, {
                x: 70,
                y: currentY,
                size: smallFontSize,
            });
            currentY -= 12;
        });

        // Mobilité internationale
        currentY -= 15;
        const mobilityText = student.student.mobility.abroad
            ? `Mobilité à l’étranger : ${student.student.mobility.details}`
            : 'Mobilité à l’étranger : Aucune';
        page.drawText(mobilityText, {
            x: 50,
            y: currentY,
            size: normalFontSize,
        });

        // Ajouter les programmes (BUT 1, BUT 2, BUT 3)
        currentY -= 30;
        ['BUT1', 'BUT2', 'BUT3'].forEach((but) => {
            const programs = student.programs[but];
            if (programs) {
                page.drawText(`${but}`, {
                    x: 50,
                    y: currentY,
                    size: normalFontSize,
                });
                currentY -= 15;
                programs.forEach((program: any) => {
                    page.drawText(
                        `${program.name} : Moyenne ${program.average}, Rang ${program.rank}`,
                        { x: 70, y: currentY, size: smallFontSize },
                    );
                    currentY -= 12;
                });
                currentY -= 15;
            }
        });

        // Nombre d'absences
        page.drawText(
            `Nombre d’absences injustifiées : ${student.otherInfo.absences}`,
            { x: 50, y: currentY, size: normalFontSize },
        );

        // Signature
        currentY -= 30;
        page.drawText(`Date et Signature du Chef de Département`, {
            x: 50,
            y: currentY,
            size: normalFontSize,
        });
        currentY -= 15;
        page.drawText(`${student.otherInfo.headOfDepartment.signatureDate}`, {
            x: 70,
            y: currentY,
            size: smallFontSize,
        });
        currentY -= 12;
        page.drawText(`${student.otherInfo.headOfDepartment.name}`, {
            x: 70,
            y: currentY,
            size: smallFontSize,
        });

        // Sauvegarder le PDF
        const pdfBytes = await pdfDoc.save();
        return Buffer.from(pdfBytes);
    }

    async sendEmailWithPdf(
        staff: any,
        student: any,
        pdfBuffer: Buffer,
    ): Promise<void> {
        const transporter = nodemailer.createTransport({
            host: 'localhost', // Serveur MailHog
            port: 1025, // Port SMTP de MailHog
            secure: false, // Pas de TLS pour MailHog
        });

        await transporter.sendMail({
            from: `"${staff.name}" <${staff.email}>`,
            to: `${student.student.firstName} ${student.student.name} <student-email@iut.local>`,
            subject: 'Votre document PDF',
            text: `Bonjour ${student.student.firstName}, veuillez trouver ci-joint votre document.`,
            attachments: [
                {
                    filename: 'Avis_Poursuite_Etudes.pdf',
                    content: pdfBuffer,
                },
            ],
        });

        console.log(`E-mail envoyé avec succès à ${student.student.name}.`);
        console.log(`Taille du PDF buffer : ${pdfBuffer.length} octets`);
    }

    async handlePdfAndSendEmail(
        studentId: number,
        staffId: number,
    ): Promise<string> {
        // Récupérer les données
        const student = this.getStudentById(studentId);
        const staff = this.getStaffById(staffId);

        // Générer le PDF
        const pdfBuffer = await this.generatePdf(student);

        // Ajouter un délai aléatoire
        const delayMs = Math.floor(Math.random() * 5000) + 1000; // Entre 1 et 5 secondes
        await delay(delayMs);

        // Envoyer l'e-mail
        await this.sendEmailWithPdf(staff, student, pdfBuffer);

        return `PDF envoyé avec succès de ${staff.email} à ${student.student.name} ${student.student.firstName}.`;
    }
}
