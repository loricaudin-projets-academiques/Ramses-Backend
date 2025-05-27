import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import {
    CreateEmailTemplateDto,
    UpdateEmailTemplateDto,
} from './email-template.dto';
import { EmailTemplate } from '@prisma/client';
import { MailService } from '../../../utils/mail.service';

@Injectable()
export class EmailTemplateService {
    constructor(
        private prisma: PrismaService,
        private mailService: MailService,
    ) {}

    /**
     * Crée un nouveau template d'email
     */
    async create(
        createTemplateDto: CreateEmailTemplateDto,
    ): Promise<EmailTemplate> {
        return this.prisma.emailTemplate.create({
            data: createTemplateDto,
        });
    }

    /**
     * Récupère tous les templates d'email
     */
    async findAll(): Promise<EmailTemplate[]> {
        return this.prisma.emailTemplate.findMany();
    }

    /**
     * Récupère un template d'email par son ID
     */
    async findById(id: number): Promise<EmailTemplate> {
        const template = await this.prisma.emailTemplate.findUnique({
            where: { id },
        });

        if (!template) {
            throw new NotFoundException(
                `Le template avec l'ID ${id} n'existe pas.`,
            );
        }

        return template;
    }

    /**
     * Récupère un template d'email par son nom
     */
    async findByName(name: string): Promise<EmailTemplate> {
        const template = await this.prisma.emailTemplate.findUnique({
            where: { name },
        });

        if (!template) {
            throw new NotFoundException(
                `Le template avec le nom "${name}" n'existe pas.`,
            );
        }

        return template;
    }

    /**
     * Met à jour un template d'email
     */
    async update(
        id: number,
        updateTemplateDto: UpdateEmailTemplateDto,
    ): Promise<EmailTemplate> {
        const template = await this.findById(id);

        return this.prisma.emailTemplate.update({
            where: { id },
            data: updateTemplateDto,
        });
    }

    /**
     * Supprime un template d'email
     */
    async delete(id: number): Promise<EmailTemplate> {
        const template = await this.findById(id);

        return this.prisma.emailTemplate.delete({
            where: { id },
        });
    }

    /**
     * Remplace les variables dans un template en utilisant les valeurs fournies
     * @param template Le template à utiliser
     * @param variables Un objet avec les valeurs des variables
     * @returns Le contenu du template avec les variables remplacées
     */
    private replaceVariables(
        content: string,
        template: EmailTemplate,
        variables: Record<string, string>,
    ): string {
        if (!content) return content;

        let result = content;
        const delimiter = template.delimiter || '§§';

        // Pour chaque variable dans le template
        template.variables.forEach((varName) => {
            if (variables[varName] !== undefined) {
                // Créer un pattern regex pour trouver toutes les occurrences de la variable
                const pattern = new RegExp(
                    `${delimiter}${varName}${delimiter}`,
                    'g',
                );
                // Remplacer toutes les occurrences par la valeur correspondante
                result = result.replace(pattern, variables[varName]);
            }
        });

        return result;
    }

    /**
     * Envoie un email en utilisant un template et en remplaçant les variables
     * @param templateName Nom du template à utiliser
     * @param to ID utilisateur ou liste d'IDs
     * @param variables Les variables à remplacer dans le template
     * @param isNotification Si c'est une notification (true) ou un email standard (false)
     * @returns Résultat de l'envoi
     */
    async sendEmailWithTemplate(
        templateName: string,
        to: string | string[],
        variables: Record<string, string>,
        isNotification: boolean = false,
    ): Promise<any> {
        // Récupérer le template
        const template = await this.findByName(templateName);

        // Remplacer les variables dans le sujet, le texte et le HTML
        const subject = this.replaceVariables(
            template.subject,
            template,
            variables,
        );
        const text = this.replaceVariables(template.text, template, variables);
        const html = template.html
            ? this.replaceVariables(template.html, template, variables)
            : undefined;

        // Envoyer l'email
        return this.mailService.sendSimpleEmail(to, subject, text, isNotification, html);
    }
    async sendEmailWithTemplateNotId(
        templateName: string,
        to: string | string[],
        variables: Record<string, string>,
        isNotification: boolean = false,
    ): Promise<any> {
        // Récupérer le template
        const template = await this.findByName(templateName);

        // Remplacer les variables dans le sujet, le texte et le HTML
        const subject = this.replaceVariables(
            template.subject,
            template,
            variables,
        );
        const text = this.replaceVariables(template.text, template, variables);
        const html = template.html
            ? this.replaceVariables(template.html, template, variables)
            : undefined;

        // Envoyer l'email
        return this.mailService.sendSimpleEmailNotId(to, subject, text, isNotification, html);
    }

    /**
     * Programme l'envoi d'un email avec template pour une date future
     * @param templateName Nom du template à utiliser
     * @param to ID utilisateur ou liste d'IDs
     * @param variables Les variables à remplacer dans le template
     * @param scheduledTime Date et heure d'envoi
     * @param isNotification Si c'est une notification (true) ou un email standard (false)
     * @returns Résultat de la programmation
     */
    async scheduleEmailWithTemplate(
        templateName: string,
        to: string | string[],
        variables: Record<string, string>,
        scheduledTime: Date | number,
        isNotification: boolean = false,
    ): Promise<any> {
        // Récupérer le template
        const template = await this.findByName(templateName);

        // Remplacer les variables dans le sujet, le texte et le HTML
        const subject = this.replaceVariables(
            template.subject,
            template,
            variables,
        );
        const text = this.replaceVariables(template.text, template, variables);
        const html = template.html
            ? this.replaceVariables(template.html, template, variables)
            : undefined;

        // Programmer l'email
        return this.mailService.scheduleEmail(to, subject, text, scheduledTime, isNotification, html);
    }

    /**
     * Programme l'envoi d'un email avec template dans un nombre spécifié de minutes
     * @param templateName Nom du template à utiliser
     * @param to ID utilisateur ou liste d'IDs
     * @param variables Les variables à remplacer dans le template
     * @param inMinutes Nombre de minutes avant l'envoi
     * @param isNotification Si c'est une notification (true) ou un email standard (false)
     * @returns Résultat de la programmation
     */
    async scheduleEmailWithTemplateMinutes(
        templateName: string,
        to: string | string[],
        variables: Record<string, string>,
        inMinutes: number,
        isNotification: boolean = false,
    ): Promise<any> {
        // Récupérer le template
        const template = await this.findByName(templateName);

        // Remplacer les variables dans le sujet, le texte et le HTML
        const subject = this.replaceVariables(
            template.subject,
            template,
            variables,
        );
        const text = this.replaceVariables(template.text, template, variables);
        const html = template.html
            ? this.replaceVariables(template.html, template, variables)
            : undefined;

        // Programmer l'email
        return this.mailService.scheduleEmailMinutes(to, subject, text, inMinutes, isNotification, html);
    }
}
