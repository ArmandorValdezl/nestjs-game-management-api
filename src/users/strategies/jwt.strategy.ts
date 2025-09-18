import { PassportStrategy } from '@nestjs/passport';
import { InjectModel } from '@nestjs/sequelize';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { envs } from '../../../config/envs';
import { User } from '../entities/user.entity';
import { ConfigService } from '@nestjs/config';
import { UnauthorizedException } from "@nestjs/common";
import { JwtPayload } from '../interfaces/jwt-payload.interface';


// export class JwtStrategy extends PassportStrategy(Strategy) {
// constructor( 
//    @InjectModel(User)
//    private readonly userModel: typeof User, 
//    private readonly configService: ConfigService,
//    ) {
//     super({
//       secretOrKey: configService.get('JWT_SECRET') || envs.JWT_SECRET,
//       jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
//    })
//   }}

export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(
        @InjectModel (User)
        private readonly userModel: typeof User,
        private readonly configService: ConfigService,
    ){
        super({
            secretOrKey: configService.get('JWT_SECRET') || envs.JWT_SECRET,
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
        });
    }

    async validate(payload: JwtPayload) {
        const { id } = payload;
        const user = await this.userModel.findOne({
            where: { id:id }
        });

        if (!user) {
            throw new UnauthorizedException('Token is not valid');
        }

        if (!user.isActive) {
            throw new UnauthorizedException('User is not active, talk with an admin');
        }

        return user;
    }
    
}
