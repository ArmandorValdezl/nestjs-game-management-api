import { applyDecorators, UseGuards } from '@nestjs/common';
import { UserRole } from '../interfaces/userRole.interface';
import { Rolprotected } from './rol-protected.decorator';
import { AuthGuard } from '@nestjs/passport';

export function Auth(...args: UserRole[]){
    return applyDecorators(Rolprotected(...args), UseGuards( AuthGuard() ));
}