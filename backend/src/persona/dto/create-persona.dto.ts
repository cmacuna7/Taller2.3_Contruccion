import { IsString, IsNotEmpty, MaxLength, IsEmail, IsOptional, IsBoolean } from 'class-validator';


export class CreatePersonaDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    nombres!: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    apellidos!: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(20)
    identificacion!: string;

    
    @IsEmail()
    @MaxLength(150)
    correo!: string;

    @IsString()
    @IsOptional()
    @MaxLength(20)
    telefono?: string;

    @IsBoolean()
    @IsOptional()
    estado?: boolean;



}
