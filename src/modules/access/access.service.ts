import { Injectable } from "@nestjs/common";
import { PrismaService } from "src/prisma/prisma.service";

@Injectable()
export class AccessService { 
    constructor(private prisma: PrismaService) { }
    
    async getAllAccess() {
        return this.prisma.access.findMany({ })
    }
}