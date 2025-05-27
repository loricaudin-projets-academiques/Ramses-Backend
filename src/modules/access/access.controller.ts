import { Controller, Get, Param, Put } from '@nestjs/common';
import { AccessService } from './access.service';

@Controller('access')
export class AccessController {
    constructor(private readonly accessService: AccessService) {}
    @Get('')
    async getAllAccess() {
        return this.accessService.getAllAccess();
    }
    @Get('role/:roleId')
    async getAllAccessByRoleId(@Param('roleId') roleId: string) {
        return this.accessService.getAllAccessByRoleId(parseInt(roleId, 10));
    }
    @Get('user/:userId')
    async getAllAccessByUserId(@Param('userId') userId: string) {
        return this.accessService.getAllAccessByUserId(userId);
    }
    @Get('name/:name')
    async getAccessByName(@Param('name') name: string) {
        return this.accessService.getAccessByName(name);
    }
    @Get('id/:id')
    async getAccessById(@Param('id') id: string) {
        return this.accessService.getAccessById(parseInt(id, 10));
    }
    @Put(':id/add/relation/role/:roleId')
    async addRoleAtAccess(
        @Param('roleId') roleId: string,
        @Param('id') accessId: string,
    ) {
        this.accessService.addRoleAtAccess(
            parseInt(roleId, 10),
            parseInt(accessId, 10),
        );
    }
    @Put(':id/delete/relation/role/:roleId')
    async deleteRoleAtAccess(
        @Param('rolerId') roleId: string,
        @Param('id') accessId: string,
    ) {
        this.accessService.deleteRoleAtAccess(
            parseInt(roleId, 10),
            parseInt(accessId, 10),
        );
    }
    @Get('checkPermission/:userId/:accessName')
    async checkPermission(
        @Param('userId') userId: string,
        @Param('accessName') accessName: string,
    ) {
        return this.accessService.checkPermission(userId, accessName);
    }
}
