import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';

@Injectable()
export class CourseService {
    constructor(private prisma: PrismaService) {}

    async createCourse(data: CreateCourseDto) {
        return this.prisma.course.create({ data });
    }

    async getAllCourses(includeArchived: boolean = false) {
        return this.prisma.course.findMany({
            where: includeArchived ? {} : { status: { not: 'archived' } },
        });
    }

    async getCourseById(id: number) {
        const course = await this.prisma.course.findUnique({ where: { id } });
        if (!course) throw new NotFoundException('Course not found');
        return course;
    }

    async updateCourse(id: number, data: UpdateCourseDto) {
        return this.prisma.course.update({
            where: { id },
            data,
        });
    }

    async archiveCourse(id: number) {
        return this.prisma.course.update({
            where: { id },
            data: { status: 'archived' },
        });
    }
}
