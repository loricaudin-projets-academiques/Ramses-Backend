import { Module } from '@nestjs/common';
import { ScheduleModule } from './schedule/schedule.module';
import { CourseModule } from './course/course.module';
import { GroupModule } from './group/group.module';
import { AvailabilityModule } from './availability/availability.module';
import { CalendarModule } from './calendar/calendar.module';
import { RoomModule } from './room/room.module';
import { TicketModule } from './ticket/ticket.module';
import { DynamicScheduleModule } from './dynamic-schedule/dynamic-schedule.module';

@Module({
    imports: [
        ScheduleModule,
        CourseModule,
        GroupModule,
        AvailabilityModule,
        CalendarModule,
        RoomModule,
        DynamicScheduleModule,
        TicketModule,
    ],
})
export class EdtModule {}
