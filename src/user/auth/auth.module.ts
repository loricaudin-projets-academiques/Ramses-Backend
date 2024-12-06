import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { HttpModule } from '@nestjs/axios';
import {UserService} from "../user.service";
import {PrismaService} from "../../prisma/prisma.service";

@Module({
  imports: [HttpModule],
  controllers: [AuthController],
  providers: [PrismaService, AuthService, UserService],
})
export class AuthModule {}
