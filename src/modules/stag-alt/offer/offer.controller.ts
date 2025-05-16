import {
    BadRequestException,
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Post,
    Put,
    Session,
    UnauthorizedException,
    Res,
} from '@nestjs/common';
import { OfferService } from './offer.service';
import { CreateOfferDto } from './dto/create-offer.dto';
import { UpdateOfferDto } from './dto/update-offer.dto';
import { OfferContractType } from '@prisma/client';

@Controller('/offers') // Base route : /offers
export class OfferController {
    constructor(private readonly offerService: OfferService) {}

    @Get()
    async getAllOffers() {
        const offers = await this.offerService.getAllOffers();
        return offers;
    }

    @Get(':id/details')
    async getOfferById(@Param('id') id: number) {
        const offer = await this.offerService.getOfferById(Number(id));
        return offer;
    }

    @Get('type/:contractType')
    async getOffersByType(
        @Param('contractType') contractType: OfferContractType,
    ) {
        const offers = await this.offerService.getAllOffersByType(contractType);
        return offers;
    }

    @Get('student')
    async getOffersByStudent(@Session() session: Record<string, any>) {
        const offers = await this.offerService.getOffersByStudent(session);
        return offers;
    }

    @Post()
    async createOffer(@Body() offerData: CreateOfferDto) {
        const offer = await this.offerService.createOffer(offerData);
        return offer;
    }

    @Put(':id')
    async updateOffer(
        @Param('id') id: number,
        @Body() offerData: UpdateOfferDto,
    ) {
        const offer = await this.offerService.updateOffer(
            Number(id),
            offerData,
        );
        return offer;
    }

    @Delete(':id')
    async deleteOffer(@Param('id') id: number) {
        const offer = await this.offerService.deleteOffer(Number(id));
        return offer;
    }

    @Get('company/:id')
    async getOffersByCompany(@Param('id') id: string) {
        const offers = await this.offerService.getOffersByCompanyId(id);
        return offers;
    }
}
