import * as FormData from 'form-data';
import Mailgun from 'mailgun.js';

export class MailService {
    private mailgun: any;
    private domain: string;
    private fromEmail: string;
    private fromName: string;

    constructor() {
        const apiKey = process.env.MAILGUN_API_KEY;
        const domain = process.env.MAILGUN_DOMAIN;
        const fromEmail = process.env.MAILGUN_FROM_EMAIL || 'noreply@ramses.site';
        const fromName = process.env.MAILGUN_FROM_NAME || 'Ramses';

        if (!apiKey || !domain) {
            console.error('Mailgun configuration is missing');
            throw new Error('Mailgun configuration is missing');
        }

        const mailgun = new Mailgun(FormData);
        this.mailgun = mailgun.client({
            username: 'api',
            key: apiKey,
            url: "https://api.eu.mailgun.net"
        });
        this.domain = domain;
        this.fromEmail = fromEmail;
        this.fromName = fromName;
    }

    /**
     * Envoie un email simple
     * @param to Destinataire
     * @param subject Sujet
     * @param text Contenu texte
     * @param html Contenu HTML (optionnel)
     * @returns Résultat de l'envoi
     */
    async sendSimpleEmail(
        to: string | string[],
        subject: string,
        text: string,
        html?: string
    ): Promise<any> {
        try {
            const toAddresses = Array.isArray(to) ? to.join(',') : to;
            const messageData: any = {
                from: `${this.fromName} <${this.fromEmail}>`,
                to: toAddresses,
                subject,
                text
            };

            if (html) {
                messageData.html = html;
            }

            const result = await this.mailgun.messages.create(this.domain, messageData);

            console.log(`Email sent to ${toAddresses}`);
            return result;
        } catch (error) {
            console.error('Failed to send email:', error);
            throw new Error(`Failed to send email: ${(error as Error).message}`);
        }
    }

    /**
     * Envoie un email basé sur un template
     * @param to Destinataire
     * @param subject Sujet
     * @param templateName Nom du template
     * @param variables Variables pour le template
     * @returns Résultat de l'envoi
     */
    async sendTemplateEmail(
        to: string | string[],
        subject: string,
        templateName: string,
        variables: Record<string, any>
    ): Promise<any> {
        try {
            const toAddresses = Array.isArray(to) ? to.join(',') : to;

            // Pour Mailgun, les variables sont envoyées dans l'en-tête X-Mailgun-Variables
            const messageData: any = {
                from: `${this.fromName} <${this.fromEmail}>`,
                to: toAddresses,
                subject,
                template: templateName,
                'h:X-Mailgun-Variables': JSON.stringify(variables)
            };

            // Si Mailgun Templates n'est pas configuré, on construit l'email manuellement
            // en utilisant le HTML généré par le service de template
            if (!process.env.USE_MAILGUN_TEMPLATES) {
                // Note: Dans ce cas, templateName n'est pas utilisé et le HTML est directement fourni
                // par le service appelant. Cette solution est compatible avec les deux approches.
                if (variables.html) {
                    messageData.html = variables.html;
                    delete messageData.template;
                    delete messageData['h:X-Mailgun-Variables'];
                }
            }

            const result = await this.mailgun.messages.create(this.domain, messageData);

            console.info(`Template email '${templateName}' sent to ${toAddresses}`);
            return result;
        } catch (error) {
            console.error(`Failed to send template email '${templateName}':`, error);
            throw new Error(`Failed to send template email: ${(error as Error).message}`);
        }
    }

}

export default new MailService();