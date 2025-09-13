import { IsString, IsEmail, IsBoolean, IsOptional, MinLength } from 'class-validator';
import { PartialType } from '@nestjs/mapped-types';
import { CreateUserDto } from './create-user.dto';

export class UpdateUserDto extends PartialType(CreateUserDto) {

     @IsString()
  @MinLength(3)
  @IsOptional() // <-- Permite que el campo sea opcional
  readonly username?: string;

  @IsString()
  @IsOptional()
  readonly fullName?: string;

  @IsEmail()
  @IsOptional()
  readonly email?: string;

  @IsBoolean()
  @IsOptional()
  readonly isActive?: boolean;
}
