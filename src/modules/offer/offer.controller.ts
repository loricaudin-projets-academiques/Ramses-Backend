import { Controller, Get, Param, Post, Body, Put, Delete } from '@nestjs/common';
import { OfferService } from './offer.service';
import { CreateOfferDto } from './dto/create-offer.dto';
import { UpdateOfferDto } from './dto/update-offer.dto';
import { OfferContractType } from '@prisma/client';

@Controller('offers') // Base route : /offers
export class OfferController {
  constructor(private readonly offerService: OfferService) { }



  @Get()
  async getAllOffers() {
    return this.offerService.getAllOffers();
  }



  @Get(':id')
  async getOfferById(@Param('id') id: number) {
    return this.offerService.getOfferById(Number(id));
  }



  @Get('type/:contractType')
  async getOffersByType(@Param('contractType') contractType: OfferContractType) {
    return this.offerService.getAllOffersByType(contractType);
  }



  @Post()
  async createOffer(@Body() offerData: CreateOfferDto) {
    return this.offerService.createOffer(offerData);
  }



  @Put(':id')
  async updateOffer(@Param('id') id: number, @Body() offerData: UpdateOfferDto) {
    return this.offerService.updateOffer(Number(id), offerData);
  }



  @Delete(':id')
  async deleteOffer(@Param('id') id: number) {
    return this.offerService.deleteOffer(Number(id));
  }
}
