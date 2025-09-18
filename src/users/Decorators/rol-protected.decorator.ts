import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../interfaces/userRole.interface'

export const META_ROLES = 'roles';

// export const Rolprotected = (...args: UserRole[]) => SetMetadata(META_ROLES, args);

export const Rolprotected = (...args: UserRole[]) => {
    return SetMetadata(META_ROLES, args);
}