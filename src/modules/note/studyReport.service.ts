import {Injectable} from '@nestjs/common';
import pdfMake from 'pdfmake/build/pdfmake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';
import * as AdmZip from 'adm-zip';
import * as fs from 'fs';
import * as path from 'path';
import {TDocumentDefinitions} from 'pdfmake/interfaces';
import {lessonDescription, lessonsName, StudentData} from './dto/generate-study-report-dto';
import {MailService} from "../../utils/mail.service";

const PdfPrinter = require('pdfmake');

const fonts = {
    Roboto: {
        normal: path.join(process.cwd(), 'src/assets/fonts/Roboto/Roboto-Regular.ttf'),
        bold: path.join(process.cwd(), 'src/assets/fonts/Roboto/Roboto-Bold.ttf'),
        italics: path.join(process.cwd(), 'src/assets/fonts/Roboto/Roboto-Italic.ttf'),
        bolditalics: path.join(process.cwd(), 'src/assets/fonts/Roboto/Roboto-BoldItalic.ttf')
    }
};

const printer = new PdfPrinter(fonts);

@Injectable()
export class StudyReportService {
    private readonly LOGO_PATH = path.join(process.cwd(), 'src/assets/img/logoIUT.png');
    private readonly PAGE_MARGIN = 50;

    constructor(private readonly mailService: MailService) {
    }

    async generateReports(fileData: StudentData[]): Promise<{message: string}> {
        try {
            const logoBase64 = await this.getLogoAsBase64();
            console.log(`Génération de ${fileData.length} rapports...`);

            await Promise.all(fileData.map(async (data) => {
                const pdfBuffer = await this.generateSingleReportAsBuffer(data, logoBase64);
                await this.sendReportByMail(data, pdfBuffer);
            }));

            return { message: "Tous les rapports ont été envoyés par email avec succès" };
        } catch (error) {
            console.error('Error generating reports:', error);
            throw error;
        }
    }

    async generateReportsAsZip(fileData: StudentData[]): Promise<Buffer> {
        try {
            const logoBase64 = await this.getLogoAsBase64();
            console.log(`Génération de ${fileData.length} rapports pour téléchargement...`);

            const zip = new AdmZip();

            // Generate all reports and add them to the zip
            await Promise.all(fileData.map(async (data) => {
                const pdfBuffer = await this.generateSingleReportAsBuffer(data, logoBase64);
                const fileName = `Avis_poursuite_etude_${data["Nom"]}_${data["Prénom"]}_${data["ID"]}.pdf`;
                zip.addFile(fileName, pdfBuffer);
            }));

            // Return the zip file as a buffer
            return zip.toBuffer();
        } catch (error) {
            console.error('Error generating reports zip:', error);
            throw error;
        }
    }

    async sendReportByMail(fileData: StudentData, pdfBuffer) {
        if (!fileData.Mails_etu) {
            console.log(`Erreur lors de l'envoi du mail, ${fileData.Prénom} n'a pas d'adresse mail.`)
            return;
        }
        console.log(`sending report to ${fileData.Prénom} `)

        await this.mailService.sendEmailWithAttachment(
            fileData.Mails_etu,
            "Votre fiche avis poursuite d'études",
            "Bonjour,\n\nVeuillez trouver ci-joint votre fiche avis poursuite d'études.\n\nCordialement,\nLe département informatique",
            pdfBuffer,
            `Avis_poursuite_etude_${fileData["Nom"]}_${fileData["Prénom"]}_${fileData["ID"]}.pdf`
        );
    }

    private async getLogoAsBase64(): Promise<string> {
        const logoBuffer = await fs.promises.readFile(this.LOGO_PATH);
        return `data:image/png;base64,${logoBuffer.toString('base64')}`;
    }

    private async generateSingleReportAsBuffer(data: StudentData, logoBase64: string): Promise<Buffer> {
        const lightGray = '#f2f2f2';
        const docDefinition: TDocumentDefinitions = {
            pageSize: 'A4',
            pageMargins: [this.PAGE_MARGIN, this.PAGE_MARGIN, this.PAGE_MARGIN, this.PAGE_MARGIN],
            content: [
                // Logo et en-tête
                {
                    columns: [
                        {
                            image: logoBase64,
                            width: 100,
                        },
                        {
                            width: '*',
                            text: ''
                        }
                    ]
                },
                // Titres
                {
                    text: "Fiche Avis Poursuite d'Etudes - Promotion 2024-2025",
                    style: 'title',
                    alignment: 'center',
                    margin: [0, 20, 0, 10]
                },
                {
                    text: "Département Informatique",
                    style: 'subtitle',
                    alignment: 'center',
                    margin: [0, 0, 0, 5]
                },
                {
                    text: "IUT Lyon 1 - Site Doua",
                    style: 'subtitle',
                    alignment: 'center',
                    margin: [0, 0, 0, 20]
                },
                // Section étudiant
                {
                    text: "FICHE D'INFORMATION ETUDIANT(E)",
                    style: 'sectionHeader',
                    margin: [0, 0, 0, 10]
                },
                // Tableau d'informations
                {
                    table: {
                        widths: ['auto', '*', 'auto', 'auto', 'auto', 'auto', 'auto'],
                        body: [
                            [
                                {text: 'NOM - Prénom : ', colSpan: 1},
                                {
                                    text: [
                                        {text: data.Nom.toUpperCase(), bold: true},
                                        ' ',
                                        data.Prénom
                                    ],
                                    colSpan: 6
                                },
                                '', '', '', '', ''
                            ],
                            [
                                'Apprentissage : (oui/non)',
                                'BUT1',
                                'non',
                                'BUT2',
                                data.Apprentissage_BUT2 || 'non',
                                'BUT3',
                                data.Apprentissage_BUT3 || 'non'
                            ],
                            [
                                "Parcours d'études :",
                                '2022/2023',
                                '',
                                '2023/2024',
                                '',
                                '2024/2025',
                                ''
                            ],
                            [
                                'Parcours BUT2',
                                {text: data.Parcours_BUT2 || '?', colSpan: 6},
                                '', '', '', '', ''
                            ],
                            [
                                'Parcours BUT3',
                                {text: data.Parcours_BUT3 || '?', colSpan: 6},
                                '', '', '', '', ''
                            ],
                            [
                                "Si mobilité à l'étranger (lieu, durée)",
                                {text: '', colSpan: 6},
                                '', '', '', '', ''
                            ]
                        ]
                    }
                },
                {
                    text: [
                        "Le département informatique se limite à fournir des ",
                        {text: "moyennes", bold: true},
                        " et des ",
                        {text: "classements", bold: true},
                        " pour les ",
                        {text: "regroupements", bold: true},
                        " suivants de matières par année (BUT 1 et BUT 2) et pour le semestre 5 (BUT 3), ",
                        {
                            text: "sans émettre d'avis sur la poursuite d'études des étudiants ni fournir d'autres documents que celui-ci",
                            bold: true
                        },
                        "."
                    ],
                    style: 'paragraph',
                    margin: [0, 20, 0, 20]
                },
                {
                    table: {
                        widths: ['auto', '*', 'auto', 'auto', 'auto', 'auto'],
                        body: [
                            [
                                {text: '', border: [false, false, false, false]},
                                {text: 'BUT 1', colSpan: 2, alignment: 'center', fillColor: lightGray},
                                '',
                                {text: '', fillColor: lightGray},
                                {text: 'BUT 2', colSpan: 2, alignment: 'center', fillColor: lightGray},
                                '',
                            ],
                            [
                                {text: '', border: [false, false, false, false]},
                                {text: 'Moy.\n(/20)', alignment: 'center', fillColor: lightGray},
                                {
                                    text: 'Rang\n(/' + data.Effectif_BUT1 + ')',
                                    alignment: 'center',
                                    fillColor: lightGray
                                },
                                {text: '', fillColor: lightGray},
                                {text: 'Moy.\n(/20)', alignment: 'center', fillColor: lightGray},
                                {
                                    text: 'Rang\n(/' + data.Effectif_BUT2 + ')',
                                    alignment: 'center',
                                    fillColor: lightGray
                                },
                            ],
                            [
                                {
                                    text: [
                                        {text: lessonsName.PROGRAMMATION, bold: true},
                                        '\n',
                                        lessonDescription.progBUT1
                                    ]
                                },
                                {text: this.formatNumber(data.ProgrammationBUT1), alignment: 'center'},
                                {text: data.RangProgBUT1, alignment: 'center'},
                                {
                                    text: [
                                        {text: lessonsName.PROGRAMMATION, bold: true},
                                        '\n',
                                        lessonDescription.progBUT2
                                    ]
                                },
                                {text: this.formatNumber(data.ProgrammationBUT2), alignment: 'center'},
                                {text: data.RangProgBUT2, alignment: 'center'},
                            ],
                            [
                                {
                                    text: [
                                        {text: lessonsName.DONNEES, bold: true},
                                        '\n',
                                        lessonDescription.donneesBUT1
                                    ]
                                },
                                {text: this.formatNumber(data.ProgrammationBUT1), alignment: 'center'},
                                {text: data.RangDonnBUT1, alignment: 'center'},
                                {
                                    text: [
                                        {text: lessonsName.DONNEES, bold: true},
                                        '\n',
                                        lessonDescription.donneesBUT2
                                    ]
                                },
                                {text: this.formatNumber(data.ProgrammationBUT2), alignment: 'center'},
                                {text: data.RangDonnBUT2, alignment: 'center'},
                            ],
                            [
                                {
                                    text: [
                                        {text: lessonsName.ASR, bold: true},
                                        '\n',
                                        lessonDescription.ASRBUT1
                                    ]
                                },
                                {text: this.formatNumber(data.ASRBUT1), alignment: 'center'},
                                {text: data.RangASRBUT1, alignment: 'center'},
                                {
                                    text: [
                                        {text: lessonsName.ASR, bold: true},
                                        '\n',
                                        lessonDescription.ASRBUT2
                                    ]
                                },
                                {text: this.formatNumber(data.ASRBUT2), alignment: 'center'},
                                {text: data.RangASRBUT2, alignment: 'center'},
                            ],
                            [
                                {
                                    text: [
                                        {text: lessonsName.MATHS, bold: true},
                                        '\n',
                                        lessonDescription.mathsBUT1
                                    ]
                                },
                                {text: this.formatNumber(data.MathsBUT1), alignment: 'center'},
                                {text: data.RangMathsBUT1, alignment: 'center'},
                                {
                                    text: [
                                        {text: lessonsName.MATHS, bold: true},
                                        '\n',
                                        lessonDescription.mathsBUT2
                                    ]
                                },
                                {text: this.formatNumber(data.MathsBUT2), alignment: 'center'},
                                {text: data.RangMathsBUT2, alignment: 'center'},
                            ],
                            [
                                {text: lessonsName.ANGLAIS, bold: true},
                                {text: this.formatNumber(data.AnglaisBUT1), alignment: 'center'},
                                {text: data.RangAnglaisBUT1, alignment: 'center'},
                                {text: lessonsName.ANGLAIS, bold: true},
                                {text: this.formatNumber(data.AnglaisBUT2), alignment: 'center'},
                                {text: data.RangAnglaisBUT2, alignment: 'center'},
                            ],
                            [
                                {
                                    text: [
                                        {text: lessonsName.EGO, bold: true},
                                        '\n',
                                        lessonDescription.EGOBUT1
                                    ]
                                },
                                {text: this.formatNumber(data.EGOBUT1), alignment: 'center'},
                                {text: data.RangEGOBUT1, alignment: 'center'},
                                {
                                    text: [
                                        {text: lessonsName.EGO, bold: true},
                                        '\n',
                                        lessonDescription.EGOBUT2
                                    ]
                                },
                                {text: this.formatNumber(data.EGOBUT2), alignment: 'center'},
                                {text: data.RangEGOBUT2, alignment: 'center'},
                            ],
                            [
                                {
                                    text: [
                                        {text: lessonsName.COMMUNICATION, bold: true},
                                        '\n',
                                        lessonDescription.commBUT1
                                    ]
                                },
                                {text: this.formatNumber(data.CommunicationBUT1), alignment: 'center'},
                                {text: data.RangCommBUT1, alignment: 'center'},
                                {
                                    text: [
                                        {text: lessonsName.COMMUNICATION, bold: true},
                                        '\n',
                                        lessonDescription.commBUT2
                                    ]
                                },
                                {text: this.formatNumber(data.CommunicationBUT2), alignment: 'center'},
                                {text: data.RangCommBUT2, alignment: 'center'},
                            ],
                        ],
                    }
                },
                {text: '', pageBreak: 'before'},
                {
                    columns: [
                        {
                            image: logoBase64,
                            width: 100,
                        },
                        {
                            width: '*',
                            text: ''
                        }
                    ]
                },
                {
                    table: {
                        widths: ['auto', '*', 'auto'],
                        body: [
                            [
                                {text: '', border: [false, false, false, false]},
                                {text: 'BUT3 - S5', colSpan: 2, alignment: 'center', fillColor: lightGray},
                                {text: '', fillColor: lightGray},
                            ],
                            [
                                {text: '', border: [false, false, false, false]},
                                {text: 'Moy. (/20)', alignment: 'center', fillColor: lightGray},
                                {text: 'Rang (/' + data.Effectif_BUT3 + ')', fillColor: lightGray},
                            ],
                            [
                                {
                                    text: [
                                        {text: lessonsName.PROGRAMMATION, bold: true},
                                        '\n',
                                        lessonDescription.progBUT3
                                    ]
                                },
                                {text: this.formatNumber(data.ProgrammationBUT3), alignment: 'center'},
                                {text: data.RangProgBUT2, alignment: 'center'},
                            ],
                            [
                                {
                                    text: [
                                        {text: lessonsName.DONNEES, bold: true},
                                        '\n',
                                        lessonDescription.donneesBUT3
                                    ]
                                },
                                {text: this.formatNumber(data.DonneesBUT3), alignment: 'center'},
                                {text: data.RangDonnBUT3, alignment: 'center'},
                            ],
                            [
                                {
                                    text: [
                                        {text: lessonsName.ASR, bold: true},
                                        '\n',
                                        lessonDescription.ASRBUT3
                                    ]
                                },
                                {text: this.formatNumber(data.ASRBUT3), alignment: 'center'},
                                {text: data.RangASRBUT3, alignment: 'center'},
                            ],
                            [
                                {
                                    text: [
                                        {text: lessonsName.MATHS, bold: true},
                                        '\n',
                                        lessonDescription.mathsBUT3
                                    ]
                                },
                                {text: this.formatNumber(data.MathsBUT3), alignment: 'center'},
                                {text: data.RangMathsBUT3, alignment: 'center'},
                            ],
                            [
                                {text: lessonsName.ANGLAIS, bold: true},
                                {text: this.formatNumber(data.AnglaisBUT3), alignment: 'center'},
                                {text: data.RangAnglaisBUT3, alignment: 'center'},
                            ],
                            [
                                {
                                    text: [
                                        {text: lessonsName.EGO, bold: true},
                                        '\n',
                                        lessonDescription.EGOBUT3
                                    ]
                                },
                                {text: this.formatNumber(data.EGOBUT3), alignment: 'center'},
                                {text: data.EGOBUT3, alignment: 'center'},
                            ],
                            [
                                {
                                    text: [
                                        {text: lessonsName.COMMUNICATION, bold: true},
                                        '\n',
                                        lessonDescription.commBUT3
                                    ]
                                },
                                {text: this.formatNumber(data.CommunicationBUT3), alignment: 'center'},
                                {text: data.RangCommBUT3, alignment: 'center'},
                            ],
                            [
                                {text: 'Nombre d\'absences injustifiées'},
                                {text: data.Nb_ABI_S5 ?? 0, alignment: 'center', colSpan: 2},
                                '',
                            ]
                        ]
                    }
                },
                {
                    stack: [
                        {
                            text: 'Date et Signature du Chef de Département',
                            alignment: 'right',
                            margin: [0, 10, 0, 10]
                        },
                        {
                            text: new Date().toLocaleDateString('fr-FR'),
                            alignment: 'right',
                            margin: [0, 0, 0, 10]
                        },
                        {
                            text: 'Noura Faci',
                            alignment: 'right',
                            margin: [0, 0, 0, 10]
                        }
                    ]
                }
            ],
            styles: {
                title: {
                    fontSize: 12,
                    bold: true
                },
                subtitle: {
                    fontSize: 11
                },
                sectionHeader: {
                    fontSize: 10,
                    bold: true
                },
                paragraph: {
                    fontSize: 9,
                    alignment: 'justify'
                }
            },
            defaultStyle: {
                fontSize: 10
            }
        };

        const pdfDoc = printer.createPdfKitDocument(docDefinition);
        const chunks: Buffer[] = [];

        return new Promise((resolve, reject) => {
            pdfDoc.on('data', (chunk) => chunks.push(chunk));
            pdfDoc.on('end', () => {
                const buffer = Buffer.concat(chunks);
                resolve(buffer);
            });
            pdfDoc.on('error', reject);
            pdfDoc.end();
        });
    }

    private formatNumber(value: number | string | undefined): string {
        if (value === undefined || value === '') return '';
        const num = typeof value === 'string' ? parseFloat(value) : value;
        return isNaN(num) ? '' : num.toFixed(2);
    }
}
