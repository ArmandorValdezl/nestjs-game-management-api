// src/games/games.module.ts
import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Game } from './game.model'; // ¡Importamos nuestro modelo de juego!
import { GamesService } from './games.service';
import { GamesController } from './games.controller';

@Module({
  imports: [SequelizeModule.forFeature([Game])],
  providers: [GamesService],
  controllers: [GamesController], // <-- Aquí conectamos el modelo a este módulo
})
export class GamesModule {}