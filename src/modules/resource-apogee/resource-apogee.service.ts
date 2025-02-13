import {Injectable} from '@nestjs/common';
import {PrismaService} from "../../prisma/prisma.service";

@Injectable()
export class ResourceApogeeService {
    constructor(
        private prisma: PrismaService,
    ) {}

    async getAll() {
        return this.prisma.resourceApogee.findMany({
            include: this.getIncludes()
        })
    }

    getIncludes() {
        return {
            groups: true,
            notes: true,
        }
    }
}
