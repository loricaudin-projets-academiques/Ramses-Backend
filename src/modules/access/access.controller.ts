import { Controller, Get, Param, Put } from '@nestjs/common';
import { AccessService } from './access.service';

@Controller('access')
export class AccessController {
    constructor(private readonly accessService: AccessService) {}
    @Get('/')
    async getAllAccess() {
        return this.accessService.getAllAccess();
    }
    @Get('/role/:roleId')
    async getAllAccessByRoleId(@Param('roleId') roleId: number) {
        return this.accessService.getAllAccessByRoleId(roleId);
    }
    @Get('/user/:userId')
    async getAllAccessByUserId(@Param('userId') userId: string) {
        return this.accessService.getAllAccessByUserId(userId);
    }
    @Get('/name/:name')
    async getAccessByName(@Param('name') name: string) {
        return this.accessService.getAccessByName(name);
    }
    @Get('/id/:id')
    async getAccessById(@Param('id') id: number) {
        return this.accessService.getAccessById(id);
    }
    @Put('/:id/add/relation/role/:roleId')
    async addRoleAtAccess(
        @Param('rolerId') roleId: number,
        @Param('id') accessId: number,
    ) {
        this.accessService.addRoleAtAccess(roleId, accessId);
    }
    @Put('/:id/delete/relation/role/:roleId')
    async deleteRoleAtAccess(
        @Param('rolerId') roleId: number,
        @Param('id') accessId: number,
    ) {
        this.accessService.deleteRoleAtAccess(roleId, accessId);
    }
    @Get('/checkPermission/:userId/:accessName')
    async checkPermission(
        @Param('userId') userId: string,
        @Param('accessName') accessName: string,
    ) {
        return this.accessService.checkPermission(userId, accessName);
    }
}
