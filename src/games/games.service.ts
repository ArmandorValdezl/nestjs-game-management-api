// src/games/games.service.ts
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Sequelize } from 'sequelize-typescript';
import { Game } from './game.model';
import { CreateGameDto } from './dto/create-game.dto';
import { JoinGameDto } from './dto/join-game.dto';

@Injectable()
export class GamesService {
  constructor(
    @InjectModel(Game) private readonly gameModel: typeof Game,
    private readonly sequelize: Sequelize // ← esta línea es clave
  ) {}

async createGame(createGameDto: CreateGameDto): Promise<Game> {
    // Aquí es donde aplicamos la solución
    // Usamos el 'spread operator' para pasar todas las propiedades del DTO
    // y dejamos que Sequelize se encargue de la creación.
    const newGame = await this.gameModel.create({
      ...createGameDto, players: [] as string[],  // Usamos 'spread operator' para pasar todas las propiedades del DTO
    } as Game); // Le decimos a TypeScript que trate este objeto como un tipo 'Game'

    return newGame;
  }

  // -----------------------------------------------------------------------------------------
  // ------------------------------- Método para unirse a una partida ------------------------
  // -----------------------------------------------------------------------------------------
  
async joinGame(gameId: string, joinGameDto: JoinGameDto): Promise<Game> {
  return await this.sequelize.transaction(async (t) => {
    const game = await this.gameModel.findOne({
      where: { id: gameId, state: 'waiting' },
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    if (!game) {
      throw new NotFoundException(`Partida con ID "${gameId}" no encontrada.`);
    }

    const players = Array.isArray(game.players) ? game.players : [];

    if (players.length >= game.maxPlayers) {
      throw new BadRequestException('La partida ya está llena.');
    }

    if (players.includes(joinGameDto.playerName)) {
      throw new BadRequestException('Ya estás en esta partida.');
    }

    game.set('players', [...players, joinGameDto.playerName]);
    await game.save({ fields: ['players'], transaction: t });
    console.log('Jugadores actualizados:', game.players);

    return game;
  });
}

  // -----------------------------------------------------------------------------------------
  // ------------------------------- Nuevo método para iniciar una partida -------------------
  // -----------------------------------------------------------------------------------------
  
  async startGame(gameId: string): Promise<Game> {
    // 1. Buscamos la partida
    const game = await this.gameModel.findByPk(gameId);

    // 2. Validamos que exista
    if (!game) {
      throw new NotFoundException(`Partida con ID "${gameId}" no encontrada.`);
    }

    // 3. Validamos que esté en el estado 'waiting'
    if (game.state !== 'waiting') {
      throw new BadRequestException('La partida no puede ser iniciada.');
    }

    // 4. Validamos que tenga al menos 2 jugadores
    if (game.players.length < 2) {
      throw new BadRequestException('Se necesitan al menos 2 jugadores para iniciar la partida.');
    }

    // Si todas las validaciones pasan, actualizamos el estado
    game.state = 'in_progress';
    return game.save();
  }

  // -----------------------------------------------------------------------------------------
  // ------------------------------- Nuevo método para obtener una partida por ID ------------
  // -----------------------------------------------------------------------------------------

  async getById(gameId: string): Promise<Game> {
    const game = await this.gameModel.findByPk(gameId);

    if (!game) {
      throw new NotFoundException(`Partida con ID "${gameId}" no encontrada.`);
    }

    return game;
  }



  // -----------------------------------------------------------------------------------------
  // ----------- Nuevo método para obtener todas las partidas en estado 'waiting' ------------
  // -----------------------------------------------------------------------------------------

  async getWaitingGames(): Promise<Game[]> {
    const waitingGames = await this.gameModel.findAll({
      where: {
        state: 'waiting',
      },
      order: [['createdAt', 'ASC']] // Opcional: ordenar por fecha de creación
    });
    return waitingGames;
  }


  // -----------------------------------------------------------------------------------------
  // ------------------------------- Nuevo método para finalizar una partida -----------------
  // -----------------------------------------------------------------------------------------

  async endGame(gameId: string): Promise<Game> {
    // 1. Buscamos la partida
    const game = await this.gameModel.findByPk(gameId);

    // 2. Validamos que exista
    if (!game) {
      throw new NotFoundException(`Partida con ID "${gameId}" no encontrada.`);
    }

    // 3. Validamos que esté en el estado 'in_progress'
    if (game.state !== 'in_progress') {
      throw new BadRequestException('La partida no puede ser finalizada.');
    }

    // 4. Calculamos y guardamos el puntaje
    const finalScore = {};
    for (const player of game.players) {
      // Para este ejercicio, asignamos un puntaje aleatorio entre 1 y 100
      finalScore[player] = Math.floor(Math.random() * 100) + 1;
    }

    game.score = finalScore;
    game.state = 'finished';

    return game.save();
  }
}




