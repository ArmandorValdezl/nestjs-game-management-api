// src/users/dto/login-user.dto.ts
import { IsNotEmpty, MinLength } from "class-validator";


export class LoginUserDto {

    
    @IsNotEmpty()
    username: string;

    @MinLength(8)
    @IsNotEmpty()
    password: string;
}