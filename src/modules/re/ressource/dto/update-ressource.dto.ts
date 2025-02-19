import { IsInt, IsOptional, IsString, Min } from "class-validator";

export class UpdateRessourceDto {
    @IsOptional()
    @IsString()
    code?: string;
  
    @IsOptional()
    @IsString()
    nom?: string;
  
    @IsOptional()
    @IsString()
    description?: string;
  
    @IsOptional()
    @IsInt()
    @Min(0)
    heuresCM?: number;
  
    @IsOptional()
    @IsInt()
    @Min(0)
    heuresTD?: number;
  
    @IsOptional()
    @IsInt()
    @Min(0)
    heuresTP?: number;
  
    @IsOptional()
    @IsInt()
    maquetteId?: number;

     
     @IsOptional()
     @IsInt()
    teacherId?: number;
    
  }
  