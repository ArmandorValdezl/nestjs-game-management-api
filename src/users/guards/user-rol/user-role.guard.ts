import {

    CanActivate,
    ExecutionContext,
    Injectable,
    UnauthorizedException,
    ForbiddenException

} from '@nestjs/common'
import { Observable } from 'rxjs';
import { Reflector } from '@nestjs/core';
import { User } from '../../entities/user.entity';
import { META_ROLES } from 'src/users/Decorators/rol-protected.decorator';

@Injectable()
 export class UserRoleGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {} 

    canActivate (
        context: ExecutionContext,
    ): boolean | Promise<boolean> | Observable<boolean> {
        const validRoles: string[] = this.reflector.get(META_ROLES, context.getHandler())

        if(!validRoles || validRoles.length === 0) {
            return true;
        }

        const request = context.switchToHttp().getRequest();
        const user = request.user as User;

        if (!user) throw new UnauthorizedException('User not found in request context');
       
        for (const role of user.role) {
            if (validRoles.includes(role)) {
                return true;
            }
        }
        
        throw new ForbiddenException('User does not have the Permission to access this resource')

    }
}