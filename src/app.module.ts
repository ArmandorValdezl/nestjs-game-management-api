// src/app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SequelizeModule } from '@nestjs/sequelize';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { GamesModule } from './games/games.module';
import { UsersModule } from './users/users.module';
import * as joi from 'joi';


@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, // Hace que ConfigModule esté disponible en toda la app
      validationSchema: joi.object({
        PORT: joi.number().required(),
        DATABASE_USERNAME: joi.string().required(),
        DATABASE_PASSWORD: joi.string().required(),
        DATABASE_HOST: joi.string().required(),
        DATABASE_PORT: joi.number().required(),
        DATABASE_NAME: joi.string().required(),
        DATABASE_SSL: joi.boolean().required(),
        JWT_SECRET: joi.string().required(),
      }),
    }),

     SequelizeModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        dialect: 'postgres',
        host: configService.get<string>('DATABASE_HOST'),
        port: configService.get<number>('DATABASE_PORT'),
        username: configService.get<string>('DATABASE_USERNAME'),
        password: configService.get<string>('DATABASE_PASSWORD'),
        database: configService.get<string>('DATABASE_NAME'),
        autoLoadModels: true,
        synchronize: true, // Ideal para desarrollo, considera cambiarlo en producción
        dialectOptions: {
          ssl: configService.get<boolean>('DATABASE_SSL')
            ? { require: true, rejectUnauthorized: false } // Configuración SSL para Neon
            : false,
        },
      }),
    }),
    // Other modules can be imported here
    GamesModule,
    UsersModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
