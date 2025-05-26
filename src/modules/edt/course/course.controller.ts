import { Controller, Post, Get, Param, Body, Put, Query } from '@nestjs/common';
import { CourseService } from './course.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';

@Controller('courses')
export class CourseController {
    constructor(private readonly courseService: CourseService) {}

    @Post()
    create(@Body() dto: CreateCourseDto) {
        return this.courseService.createCourse(dto);
    }

    @Get()
    getAll(@Query('includeArchived') includeArchived?: string) {
        const includeArchivedBool = includeArchived === 'true';
        return this.courseService.getAllCourses(includeArchivedBool);
    }

    @Get(':id')
    getOne(@Param('id') id: number) {
        return this.courseService.getCourseById(+id);
    }

    @Put(':id')
    update(@Param('id') id: number, @Body() dto: UpdateCourseDto) {
        return this.courseService.updateCourse(+id, dto);
    }

    @Put(':id/archive')
    archive(@Param('id') id: number) {
        return this.courseService.archiveCourse(+id);
    }
}
