import * as FormData from 'form-data';
import Mailgun from 'mailgun.js';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MailService {
    private mailgun: any;
    private domain: string;
    private fromEmail: string;
    private fromName: string;

    constructor(private configService: ConfigService) {
        const apiKey = this.configService.get<string>('MAILGUN_API_KEY');
        const domain = this.configService.get<string>('MAILGUN_DOMAIN');
        const fromEmail = this.configService.get<string>('MAILGUN_FROM_EMAIL') || 'noreply@ramses.site';
        const fromName = this.configService.get<string>('MAILGUN_FROM_NAME') || 'Ramses';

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
     * Programme l'envoi d'un email pour une date future
     * @param to Destinataire
     * @param subject Sujet
     * @param text Contenu texte
     * @param scheduledTime Date et heure d'envoi (timestamp ou objet Date)
     * @param html Contenu HTML (optionnel)
     * @returns Résultat de la programmation
     */
    async scheduleEmail(
        to: string | string[],
        subject: string,
        text: string,
        scheduledTime: Date | number,
        html?: string
    ): Promise<any> {
        try {
            const toAddresses = Array.isArray(to) ? to.join(',') : to;

            // Convertir en objet Date si nécessaire
            const scheduleDate = typeof scheduledTime === 'number'
                ? new Date(scheduledTime)
                : scheduledTime;

            // Vérifier que la date est dans le futur
            const now = new Date();
            if (scheduleDate <= now) {
                throw new Error('La date programmée doit être dans le futur');
            }

            // Formatage de la date pour Mailgun (RFC 2822)
            const formattedDate = scheduleDate.toUTCString();

            const messageData: any = {
                from: `${this.fromName} <${this.fromEmail}>`,
                to: toAddresses,
                subject,
                text,
                'o:deliverytime': Math.floor(scheduleDate.getTime() / 1000) // Conversion en timestamp Unix
            };

            if (html) {
                messageData.html = html;
            }

            const result = await this.mailgun.messages.create(this.domain, messageData);

            console.log(`Email programmé pour ${formattedDate} à destination de ${toAddresses}`);
            return result;
        } catch (error) {
            console.error('Échec de la programmation d\'email:', error);
            throw new Error(`Échec de la programmation d'email: ${(error as Error).message}`);
        }
    }

    /**
    * Programme l'envoi d'un email dans un nombre spécifié de minutes
    * @param to Destinataire
    * @param subject Sujet
    * @param text Contenu texte
    * @param inMinutes Nombre de minutes avant l'envoi
    * @param html Contenu HTML (optionnel)
    * @returns Résultat de la programmation
    */
    async scheduleEmailMinutes(
        to: string | string[],
        subject: string,
        text: string,
        inMinutes: number,
        html?: string
    ): Promise<any> {
        try {
            if (inMinutes <= 0) {
                throw new Error('Le nombre de minutes doit être positif');
            }

            const scheduledTime = new Date();
            scheduledTime.setMinutes(scheduledTime.getMinutes() + inMinutes);

            return await this.scheduleEmail(to, subject, text, scheduledTime, html);
        } catch (error) {
            console.error(`Échec de la programmation d'email dans ${inMinutes} minutes:`, error);
            throw new Error(`Échec de la programmation d'email: ${(error as Error).message}`);
        }
    }

    /**
     * Envoi un email avec un fichier attaché
     * @param to Destinataire
     * @param subject Sujet
     * @param text Contenu texte
     * @param attachment Fichier
     * @param filename Nom du fichier
     * @returns
     */
    async sendEmailWithAttachment(
        to: string | string[],
        subject: string,
        text: string,
        attachment: Buffer,
        filename: string
    ): Promise<any> {
        try {
            const toAddresses = Array.isArray(to) ? to.join(',') : to;
            console.log(`Sending email to ${toAddresses}`);

            // Créer une pièce jointe conforme
            const fileAttachment = {
                filename,
                data: attachment,
                contentType: 'application/pdf'
            };

            const messageData: any = {
                from: `${this.fromName} <${this.fromEmail}>`,
                to: toAddresses,
                subject,
                text,
                attachment: [fileAttachment]
            };

            const result = await this.mailgun.messages.create(this.domain, messageData);
            console.log(`Email with attachment sent to ${toAddresses}`);
            return result;
        } catch (error) {
            console.error('Failed to send email with attachment:', error);
            throw new Error(`Failed to send email: ${(error as Error).message}`);
        }
    }

}