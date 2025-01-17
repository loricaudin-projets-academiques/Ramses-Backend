import { Module } from '@nestjs/common';
import { GroupeService } from './groupe.service';
import { GroupeController } from './groupe.controller';

@Module({
  providers: [GroupeService],
  controllers: [GroupeController]
})
export class GroupeModule {}
