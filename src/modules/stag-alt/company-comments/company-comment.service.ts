import {
    Injectable,
    NotFoundException,
    UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import {
    CreateCompanyCommentDto,
    UpdateCompanyCommentDto,
} from './company-comment.dto';

@Injectable()
export class CompanyCommentService {
    constructor(private prisma: PrismaService) {}

    async createComment(authorId: string, createDto: CreateCompanyCommentDto) {
        // Vérifier si l'entreprise existe
        const company = await this.prisma.company.findUnique({
            where: { id_company: createDto.company_id },
        });

        if (!company) {
            throw new NotFoundException(
                `L'entreprise avec l'ID ${createDto.company_id} n'existe pas.`,
            );
        }

        // Créer le commentaire
        return this.prisma.companyComment.create({
            data: {
                content: createDto.content,
                author: {
                    connect: { id: authorId },
                },
                company: {
                    connect: { id_company: createDto.company_id },
                },
            },
            include: {
                author: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        email: true,
                    },
                },
            },
        });
    }

    async getCommentById(id: string) {
        const comment = await this.prisma.companyComment.findUnique({
            where: { id },
            include: {
                author: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        email: true,
                    },
                },
            },
        });

        if (!comment) {
            throw new NotFoundException(
                `Le commentaire avec l'ID ${id} n'existe pas.`,
            );
        }

        return comment;
    }

    async getCommentsByCompany(companyId: string) {
        return this.prisma.companyComment.findMany({
            where: { company_id: companyId },
            include: {
                author: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        email: true,
                    },
                },
            },
            orderBy: { created_at: 'desc' },
        });
    }

    async updateComment(
        id: string,
        userId: string,
        updateDto: UpdateCompanyCommentDto,
    ) {
        // Vérifier si le commentaire existe et appartient à l'utilisateur
        const comment = await this.prisma.companyComment.findUnique({
            where: { id },
        });

        if (!comment) {
            throw new NotFoundException(
                `Le commentaire avec l'ID ${id} n'existe pas.`,
            );
        }

        if (comment.author_id !== userId) {
            throw new UnauthorizedException(
                "Vous n'êtes pas autorisé à modifier ce commentaire.",
            );
        }

        return this.prisma.companyComment.update({
            where: { id },
            data: { content: updateDto.content },
            include: {
                author: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        email: true,
                    },
                },
            },
        });
    }

    async deleteComment(id: string, userId: string) {
        // Vérifier si le commentaire existe et appartient à l'utilisateur
        const comment = await this.prisma.companyComment.findUnique({
            where: { id },
        });

        if (!comment) {
            throw new NotFoundException(
                `Le commentaire avec l'ID ${id} n'existe pas.`,
            );
        }

        if (comment.author_id !== userId) {
            throw new UnauthorizedException(
                "Vous n'êtes pas autorisé à supprimer ce commentaire.",
            );
        }

        return this.prisma.companyComment.delete({
            where: { id },
        });
    }

    async getCommentsByUser(userId: string) {
        return this.prisma.companyComment.findMany({
            where: { author_id: userId },
            include: {
                author: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        email: true,
                    },
                },
            },
            orderBy: { created_at: 'desc' },
        });
    }
}
