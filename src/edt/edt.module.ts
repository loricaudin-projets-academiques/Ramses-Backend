import { Module } from '@nestjs/common';
import { ScheduleModule } from './schedule/schedule.module';
import { CourseModule } from './course/course.module';
import { GroupModule } from './group/group.module';
import { AvailabilityModule } from './availability/availability.module';

@Module({
  imports: [
    ScheduleModule,
    CourseModule,
    GroupModule,
    AvailabilityModule,
  ],
})
export class EdtModule {}
