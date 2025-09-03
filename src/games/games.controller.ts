// src/games/games.controller.ts
import { Controller, Post, Body, Get, Param, BadRequestException, Patch  } from '@nestjs/common';
import { GamesService } from './games.service';
import { CreateGameDto } from './dto/create-game.dto';
import { Game } from './game.model';
import { JoinGameDto } from './dto/join-game.dto';


@Controller('games') // <-- Aquí definimos la ruta base, en este caso 'games'
export class GamesController {
  constructor(private readonly gamesService: GamesService) {}

  @Post() // <-- Este decorador define un endpoint POST a /games
  async create(@Body() createGameDto: CreateGameDto): Promise<Game> {
    return this.gamesService.createGame(createGameDto);
  }
  
  // --- Nuevo endpoint para unirse a una partida ---
  @Post(':id/join') // <-- Aquí definimos la ruta con el parámetro de ID
  async join(
    @Param('id') gameId: string,
    @Body() joinGameDto: JoinGameDto
  ): Promise<Game> {
    // Usamos un try-catch para manejar los errores lanzados desde el servicio
    try {
      return await this.gamesService.joinGame(gameId, joinGameDto);
    } catch (error) {
      // Re-lanzamos la excepción para que NestJS la maneje como un error HTTP
      throw error;
    }
  }

  @Patch(':id/start')
  async start(@Param('id') gameId: string): Promise<Game> {
    return this.gamesService.startGame(gameId);
  }

  @Get(':id') 
  async getById(@Param('id') gameId: string): Promise<Game> {
    return this.gamesService.getById(gameId);
  }

  @Get('all/waiting') // <-- Nuevo endpoint para listar partidas
  async getWaitingGames(): Promise<Game[]> {
    return this.gamesService.getWaitingGames();
  }

  @Patch(':id/end') // <-- Nuevo endpoint para finalizar una partida
  async end(@Param('id') gameId: string): Promise<Game> {
    return this.gamesService.endGame(gameId);
  }

}