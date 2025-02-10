import { Module } from '@nestjs/common';
import { CalendarService } from './calendar.service';
import { CalendarController } from './calendar.controller';
import { filter } from 'rxjs';
import { UserService } from 'src/user/user.service';

@Module({
  providers: [CalendarService],
  controllers: [CalendarController]
})
export class CalendarModule {

}
