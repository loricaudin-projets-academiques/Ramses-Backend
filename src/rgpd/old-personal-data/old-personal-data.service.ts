import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { OldPersonalData } from './dto/old-personal-data.model';
import { UserService } from 'src/user/user.service';
import { TypeData } from '@prisma/client';

@Injectable()
export class OldPersonalDataService {

    constructor(private prismaService : PrismaService, 
        private userService : UserService, 
    ) {}

    public async createOldSaveOfPersonalData(oldPersonalData : OldPersonalData): Promise<{ message: string }> {
        let message : string = ''; 
        const oldData = await this.prismaService.oldPersonalData.findMany({
            where : { userId : oldPersonalData.userId}, 
        })

        const user = await this.userService.getUserById(oldPersonalData.userId); 

        if(oldPersonalData.firstName) {
            const firstNameOldData = oldData.find((data) => data.typeData === 'FIRSTNAME');
            message += 'le prénom, '; 
            if(firstNameOldData) {
                await this.updateOldPersonalDataById(firstNameOldData.id, user.firstName); 
                await this.userService.updateFirstName(oldPersonalData.userId, oldPersonalData.firstName); 
            } else {
                await this.createOldPersonalData(oldPersonalData.userId, 'FIRSTNAME', user.firstName); 
                await this.userService.updateFirstName(oldPersonalData.userId, oldPersonalData.firstName); 
            }
        }
            
        if(oldPersonalData.lastName) {
            message += 'le nom, '
            const lastNameOldData = oldData.find((data) => data.typeData === 'LASTNAME');                
            if(lastNameOldData) {
                await this.updateOldPersonalDataById(lastNameOldData.id, user.lastName); 
                await this.userService.updateLastName(oldPersonalData.userId, oldPersonalData.lastName); 
            } else {
                await this.createOldPersonalData(oldPersonalData.userId, 'LASTNAME', user.lastName); 
                await this.userService.updateLastName(oldPersonalData.userId, oldPersonalData.lastName); 
            }
        }
            
        if(oldPersonalData.email) {
            message += "l'email, "
            const emailOldData = oldData.find((data) => data.typeData === 'EMAIL');
            if(emailOldData) {
                message += 'update'
                await this.updateOldPersonalDataById(emailOldData.id, user.email); 
                await this.userService.updateEmail(oldPersonalData.userId, oldPersonalData.email); 
            } else {
                message += 'create'
                await this.createOldPersonalData(oldPersonalData.userId, 'EMAIL', user.email); 
                await this.userService.updateEmail(oldPersonalData.userId, oldPersonalData.email); 
            }
        }
            
        if(oldPersonalData.dateBorn) {
            message += "la date de naissance, "
            const dateBornOldData = oldData.find((data) => data.typeData === 'DATEBORN');
            if(dateBornOldData) {
                await this.updateOldPersonalDataById(dateBornOldData.id, user.email); 
                await this.userService.updateDateBorn(oldPersonalData.userId, oldPersonalData.dateBorn); 
            } else {
                await this.createOldPersonalData(oldPersonalData.userId, 'DATEBORN', user.dateBorn.toISOString());
                await this.userService.updateDateBorn(oldPersonalData.userId, oldPersonalData.dateBorn); 
            }
        }
        
        message = JSON.stringify(oldPersonalData) + 'Les données personnelles comme ' + message.replace(/, $/, '') + "ont été modifiés avec succès"; 
        return {message : message}
    }

    private async updateOldPersonalDataById(id : number, values : string) : Promise<any> {
        return this.prismaService.oldPersonalData.update({
            where : {id : id}, 
            data : {
                value : values
            }
        });
    }

    private async createOldPersonalData(userId : number, typeData : TypeData, values :string) : Promise<any> {
        return this.prismaService.oldPersonalData.create({
            data : {
                userId : userId, 
                typeData : typeData,
                value : values
            }
        }); 
    }

}
