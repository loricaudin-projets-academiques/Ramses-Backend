import { Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { RoleService } from './role.service';

@Controller('role')
export class RoleController {
    constructor(private roleService: RoleService) {}
    @Get('')
    async getAllRoles() {
        return this.roleService.getAllRoles();
    }
    @Get('user/:userId')
    async getAllRolesByUserId(@Param('userId') userId: string) {
        return this.roleService.getAllRolesByUserId(userId);
    }
    @Get('id/:id')
    async getRoleById(@Param('id') id: string) {
        return this.roleService.getRoleById(parseInt(id, 10));
    }
    @Get('name/:name')
    async getRoleByName(@Param('name') name: string) {
        return this.roleService.getRoleByName(name);
    }
    @Post('add/:name')
    async createRole(@Param('name') name: string) {
        this.roleService.createRole(name);
    }
    @Put(':id/update/:name')
    async updateRole(@Param('id') id: string, @Param('name') name: string) {
        this.roleService.updateRole(parseInt(id, 10), name);
    }
    @Delete(':id/delete')
    async deleteRole(@Param('id') id: string) {
        this.roleService.deleteRole(parseInt(id, 10));
    }
    @Put(':id/add/relation/access/:accessId')
    async addAccessAtRole(
        @Param(':accessId') accessId: string,
        @Param(':id') roleId: string,
    ) {
        this.roleService.addAccessAtRole(parseInt(accessId, 10), parseInt(roleId, 10));
    }
    @Put(':id/delete/relation/access/:accessId')
    async deleteAccessAtRole(
        @Param(':accessId') accessId: string,
        @Param(':id') roleId: string,
    ) {
        this.roleService.deleteAccessAtRole(parseInt(accessId, 10), parseInt(roleId, 10));
    }
    @Put(':id/add/relation/user/:userId')
    async addUserAtRole(
        @Param(':userId') userId: string,
        @Param(':id') roleId: string,
    ) {
        this.roleService.addUserAtRole(userId, parseInt(roleId, 10));
    }
    @Put(':id/delete/relation/user/:userId')
    async deleteUserAtRole(
        @Param(':userId') userId: string,
        @Param(':id') roleId: string,
    ) {
        this.roleService.deleteUserAtRole(userId, parseInt(roleId, 10));
    }
}
