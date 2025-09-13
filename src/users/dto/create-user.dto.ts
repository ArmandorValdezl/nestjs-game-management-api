import { IsEmail, IsString, MinLength, IsBoolean } from "class-validator";


export class CreateUserDto {
    @IsString()
    @MinLength(3)
    username: string;

    @IsString()
    fullname: string;

    @IsEmail()
    email: string;

    @IsBoolean()
    isActive: boolean;
    
}



