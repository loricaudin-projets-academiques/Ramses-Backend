import {
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Body,
    Param,
    UseGuards,
    Session,
    UnauthorizedException,
    NotFoundException,
    BadRequestException,
} from '@nestjs/common';
import { CompanyCommentService } from './company-comment.service';
import {
    CreateCompanyCommentDto,
    UpdateCompanyCommentDto,
} from './company-comment.dto';
import { AuthBlockGuard } from '../../../modules/common/guards/auth.block.guard';
import { UserService } from '../../../modules/user/user.service';

@Controller('company-comments')
@UseGuards(AuthBlockGuard)
export class CompanyCommentController {
    constructor(
        private readonly companyCommentService: CompanyCommentService,
        private readonly userService: UserService,
    ) {}

    @Post()
    async createComment(
        @Body() createDto: CreateCompanyCommentDto,
        @Session() session: Record<string, any>,
    ) {
        const user = await this.userService.getUserWithSession(session);

        if (!user) {
            throw new UnauthorizedException(
                'Vous devez être connecté pour poster un commentaire.',
            );
        }

        return this.companyCommentService.createComment(user.id, createDto);
    }

    @Get('company/:companyId')
    async getCommentsByCompany(@Param('companyId') companyId: string) {
        if (!companyId) {
            throw new BadRequestException("L'ID de l'entreprise est requis.");
        }

        return this.companyCommentService.getCommentsByCompany(companyId);
    }

    @Get('user/me')
    async getMyComments(@Session() session: Record<string, any>) {
        const user = await this.userService.getUserWithSession(session);

        if (!user) {
            throw new UnauthorizedException(
                'Vous devez être connecté pour voir vos commentaires.',
            );
        }

        return this.companyCommentService.getCommentsByUser(user.id);
    }

    @Get(':id')
    async getCommentById(@Param('id') id: string) {
        if (!id) {
            throw new BadRequestException("L'ID du commentaire est requis.");
        }

        return this.companyCommentService.getCommentById(id);
    }

    @Put(':id')
    async updateComment(
        @Param('id') id: string,
        @Body() updateDto: UpdateCompanyCommentDto,
        @Session() session: Record<string, any>,
    ) {
        const user = await this.userService.getUserWithSession(session);

        if (!user) {
            throw new UnauthorizedException(
                'Vous devez être connecté pour modifier un commentaire.',
            );
        }

        return this.companyCommentService.updateComment(id, user.id, updateDto);
    }

    @Delete(':id')
    async deleteComment(
        @Param('id') id: string,
        @Session() session: Record<string, any>,
    ) {
        const user = await this.userService.getUserWithSession(session);

        if (!user) {
            throw new UnauthorizedException(
                'Vous devez être connecté pour supprimer un commentaire.',
            );
        }

        return this.companyCommentService.deleteComment(id, user.id);
    }
}
