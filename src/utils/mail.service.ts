import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import Mailgun from 'mailgun.js';
import * as formData from 'form-data';

@Injectable()
export class MailService {
    private mailgun;
    private domain: string;
    private fromEmail: string;
    private fromName: string;

  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
  ) {
    const apiKey = this.configService.get<string>('MAILGUN_API_KEY') || "09384ba0764c46de7915a2fb9ec5d667-e71583bb-c1ff2b42";
    const domain = this.configService.get<string>('MAILGUN_DOMAIN') || "mg.ramses12.site";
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
   * Normalise un ID utilisateur ou une liste d'IDs en tableau
   */
  private normalizeUserIds(to: string | string[]): string[] {
    return Array.isArray(to) ? to : [to];
  }

  /**
   * Filtre les utilisateurs en fonction de leurs préférences de notification/mail
   * @param to ID utilisateur ou liste d'IDs à filtrer
   * @param isNotification Si c'est une notification (true) ou un email (false)
   * @returns Liste des adresses email des utilisateurs qui peuvent recevoir le message
   */
  private async filterUsers(to: string | string[], isNotification: boolean = false): Promise<string[]> {
    const userIds = this.normalizeUserIds(to);

    const users = await this.prisma.user.findMany({
      where: {
        id: { in: userIds },
        // Filtre en fonction du type de message
        ...(isNotification
          ? { canBeNotified: true }
          : { canBeMailContacted: true })
      },
      select: {
        email: true,
      }
    });

        return users.map((user) => user.email);
    }

  /**
   * Envoie un email simple à un ou plusieurs utilisateurs
   */
  async sendSimpleEmail(
    to: string | string[],
    subject: string,
    text: string,
    isNotification: boolean = false,
    html?: string,
  ): Promise<any> {
    // Filtrer les utilisateurs selon leurs préférences
    const recipients = await this.filterUsers(to, isNotification);

    if (recipients.length === 0) {
      return { success: false, message: 'Aucun destinataire autorisé à recevoir ce message' };
    }

        // Préparation du message
        const messageData = {
            from: `${this.fromName} <${this.fromEmail}>`,
            to: recipients,
            subject,
            text,
            ...(html && { html }),
        };

        // Envoi de l'email
        try {
            const response = await this.mailgun.messages.create(
                this.domain,
                messageData,
            );
            return {
                success: true,
                message: 'Email envoyé avec succès',
                response,
            };
        } catch (error) {
            console.error("Erreur lors de l'envoi de l'email:", error);
            return {
                success: false,
                message: "Erreur lors de l'envoi de l'email",
                error,
            };
        }
    }

  /**
   * Programme l'envoi d'un email à une date/heure spécifique
   */
  async scheduleEmail(
    to: string | string[],
    subject: string,
    text: string,
    scheduledTime: Date | number,
    isNotification: boolean = false,
    html?: string,
  ): Promise<any> {
    // Filtrer les utilisateurs selon leurs préférences
    const recipients = await this.filterUsers(to, isNotification);

    if (recipients.length === 0) {
      return { success: false, message: 'Aucun destinataire autorisé à recevoir ce message' };
    }

        // Convertir le temps programmé au format attendu par Mailgun
        const timeString =
            typeof scheduledTime === 'number'
                ? new Date(scheduledTime).toUTCString()
                : scheduledTime.toUTCString();

        // Préparation du message
        const messageData = {
            from: `${this.fromName} <${this.fromEmail}>`,
            to: recipients,
            subject,
            text,
            ...(html && { html }),
            'o:deliverytime': timeString,
        };

        // Programmation de l'email
        try {
            const response = await this.mailgun.messages.create(
                this.domain,
                messageData,
            );
            return {
                success: true,
                message: 'Email programmé avec succès',
                response,
            };
        } catch (error) {
            console.error("Erreur lors de la programmation de l'email:", error);
            return {
                success: false,
                message: "Erreur lors de la programmation de l'email",
                error,
            };
        }
    }

  /**
   * Programme l'envoi d'un email dans un délai en minutes
   */
  async scheduleEmailMinutes(
    to: string | string[],
    subject: string,
    text: string,
    minutes: number,
    isNotification: boolean = false,
    html?: string,
  ): Promise<any> {
    const now = new Date();
    const scheduledTime = new Date(now.getTime() + minutes * 60000);
    return this.scheduleEmail(to, subject, text, scheduledTime, isNotification, html);
  }
}
