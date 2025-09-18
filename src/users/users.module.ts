// // src/users/users.module.ts

// import { Module } from '@nestjs/common';
// import { UsersService } from './users.service';
// import { UsersController } from './users.controller';
// import { SequelizeModule } from '@nestjs/sequelize';
// import { JwtModule } from '@nestjs/jwt';
// import { User } from './entities/user.entity';
// import { ConfigService } from '@nestjs/config';

// @Module({
//   controllers: [UsersController],
//   providers: [UsersService],
//   imports: [
    
//     SequelizeModule.forFeature([User]),
    

//     JwtModule.register({
//       secret: 'AMOR_FRATERNAL', // ¡MUY IMPORTANTE! Mueve esto a variables de entorno en un proyecto real.
//       signOptions: { expiresIn: '3h' }, // El token expirará en 1 hora
//     }),
//   ],
//   exports: [UsersService],
// })
// export class UsersModule {}

// 

// src/users/users.module.ts

import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { SequelizeModule } from '@nestjs/sequelize';
import { JwtModule } from '@nestjs/jwt';
import { User } from './entities/user.entity';
import { ConfigService, ConfigModule } from '@nestjs/config';
import { JwtStrategy } from './strategies/jwt.strategy';
import { PassportModule } from '@nestjs/passport';

@Module({
  controllers: [UsersController],
  providers: [UsersService, JwtStrategy],
  imports: [
    SequelizeModule.forFeature([User]),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    
    // Esto sigue funcionando perfectamente porque mi ConfigModule esta global en app.module.ts

    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get('JWT_SECRET'),
        signOptions: { expiresIn: configService.get('JWT_EXPIRES_IN') }, // También puedes leer la expiración
      }),
    }),
  ],
  exports: [UsersService, PassportModule, SequelizeModule, JwtModule, JwtStrategy],
})
export class UsersModule {}