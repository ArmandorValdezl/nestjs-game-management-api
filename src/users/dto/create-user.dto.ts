// src/users/dto/create-user.dto.ts

import { IsEmail, IsString, MinLength, IsBoolean } from "class-validator";


export class CreateUserDto {
    @IsString()
    @MinLength(3)
    username: string;

    @IsString()
    @MinLength(8)
    password: string;

    @IsString()
    fullname: string;

    @IsEmail()
    email: string;

    @IsBoolean()
    isActive: boolean;
    
}



