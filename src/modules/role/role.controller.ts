import { Controller } from "@nestjs/common";
import { Role } from "@prisma/client";

@Controller('role')
export class RoleController { 
    
    async getAllRoles(){
        // TODO retourne une liste de role sou forme de string
        return null;
    }

    async getAllRolesByUserId(userId: string ){
        // TODO retourne une liste de tout les role d'un user
        return null;
    }

    async getAllAccesByRoleId(roleId: number ){
        // TODO retourne une liste de tout les Access associé à un role
        return null;
    }

    async getAllAccessByUserId(userId: string ){
        // TODO retourne une liste de tout les Access associé à un utilisateur
        return null;
    }

    async getRoleByName(name: string) {
        
    }
}