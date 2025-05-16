import { Controller } from '@nestjs/common';
import { RoleAccessService } from './role-access.service';

@Controller('roleAccess')
export class RoleAccessController {
    constructor(private readonly roleAccessService: RoleAccessService) {}
}
