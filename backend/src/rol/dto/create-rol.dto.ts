import { IsString, IsNotEmpty, MaxLength, IsOptional, IsBoolean } from 'class-validator';

export class CreateRolDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    nombre!: string;

    @IsString()
    @IsOptional()
    @MaxLength(255)
    descripcion?: string;

    @IsBoolean()
    @IsOptional()
    estado?: boolean;
}
