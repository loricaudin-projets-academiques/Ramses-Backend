import { Controller, Get, Post, Body, Param, Put } from '@nestjs/common';
import { ConsentLogService } from './consent-log.service';
import { CreateConsentDto } from './dto/create-consent.dto';
import { UpdateConsentDto } from './dto/update-consent.dto';

@Controller('consent-logs')
export class ConsentLogController {
  constructor(private readonly consentService: ConsentLogService) {}

  @Post()
  create(@Body() createConsentDto: CreateConsentDto) {
    return this.consentService.createConsent(createConsentDto);
  }

  @Get()
  getAll() {
    return this.consentService.getAllConsents();
  }

  @Get(':userId')
  getByUser(@Param('userId') userId: number) {
    return this.consentService.getConsentsByUser(+userId);
  }

  @Put(':id')
  update(@Param('id') id: number, @Body() updateConsentDto: UpdateConsentDto) {
    return this.consentService.updateConsent(+id, updateConsentDto);
  }
}
