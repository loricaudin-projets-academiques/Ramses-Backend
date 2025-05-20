import { Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { RoleService } from './role.service';
import { access } from 'fs';

@Controller('role')
export class RoleController {
    constructor(private roleService: RoleService) {}
    @Get('/')
    async getAllRoles() {
        return this.roleService.getAllRoles();
    }
    @Get('/user/:userId')
    async getAllRolesByUserId(@Param('userId') userId: string) {
        return this.roleService.getAllRolesByUserId(userId);
    }
    @Get('/id/:id')
    async getRoleById(@Param('id') id: number) {
        return this.roleService.getRoleById(id);
    }
    @Get('/name/:name')
    async getRoleByName(@Param('name') name: string) {
        return this.roleService.getRoleByName(name);
    }
    @Post('/add/:name')
    async createRole(@Param('name') name: string) {
        this.roleService.createRole(name);
    }
    @Put('/:id/update/:description')
    async updateRole(
        @Param('id') id: number,
        @Param('description') description: string,
    ) {
        this.roleService.updateRole(id, description);
    }
    @Delete('/:id/delete')
    async deleteRole(@Param('id') id: number) {
        this.roleService.deleteRole(id);
    }
    @Put('/:id/add/relation/access/:accessId')
    async addAccessAtRole(@Param(':accessId') accessId: number, @Param(':id') roleId: number) {
        this.roleService.addAccessAtRole(accessId, roleId);
    }
    @Put('/:id/delete/relation/access')
    async deleteAccessAtRole(@Param(':accessId') accessId: number, @Param(':id') roleId: number) {
        this.roleService.deleteAccessAtRole(accessId, roleId);
    }
    @Put('/:id/add/relation/user/:accessId')
    async addUserAtRole(@Param(':accessId') userId: string, @Param(':id') roleId: number) {
        this.roleService.addUserAtRole(userId, roleId);
    }
    @Put('/:id/delete/relation/user/:accessId')
    async deleteUserAtRole(@Param(':accessId') userId: string, @Param(':id') roleId: number) {
        this.roleService.deleteUserAtRole(userId, roleId);
    }
}
