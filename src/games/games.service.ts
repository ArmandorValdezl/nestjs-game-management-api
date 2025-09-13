// src/games/games.service.ts
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Sequelize } from 'sequelize-typescript';
import { Game } from './game.model';
import { CreateGameDto, GameState } from './dto/create-game.dto';
import { JoinGameDto } from './dto/join-game.dto';
import { User } from 'src/users/entities/user.entity';
import { UsersService } from 'src/users/users.service';
import { GameWithAssociations } from './game-with-associations';

@Injectable()
export class GamesService {
  constructor(

    @InjectModel(Game) private readonly gameModel: typeof Game,
    private readonly sequelize: Sequelize, // ← esta línea es clave

     @InjectModel(User) private readonly userModel: typeof User, // <-- ¡Inyectamos el modelo User!
     private readonly usersService: UsersService,

  ) {}
  

async createGame(createGameDto: CreateGameDto) {
const { name, maxPlayers, userId, state } = createGameDto;
  try {

    const newGame = await this.gameModel.create({
      name: name,
      maxPlayers: maxPlayers,
      state: state || 'waiting', // Valor por defecto 'waiting' si no se proporciona
      players: [] as User[],
      score: null,
    }); 
  
    // Si se proporciona un userId, asociamos el usuario creador al juego
    if (userId) {
        const user = await this.userModel.findByPk(userId);
        if (user) {
          await newGame.$add('players', user); // Usamos $add para asociar el usuario
        } else {
          throw new NotFoundException(`Usuario con ID "${userId}" no encontrado.`);
        }     
      }

    return newGame; 
    
  } catch (error) {
  if (error instanceof NotFoundException) {
    throw error;
  }
  throw new BadRequestException('Error al crear la partida.');
}
  

}



//  -----------------------------------------------------------------------------------------
//  ------------------------------- Método para unirse a una partida ------------------------
//  -----------------------------------------------------------------------------------------
  

  
async joinGame(gameId: string, joinGameDto: JoinGameDto) {
  const { userId } = joinGameDto;

  if (!userId) {
    throw new BadRequestException('userId is required to join a game');
  }

  const game = await this.gameModel.findByPk(gameId, {
    include: [{ model: User, as: 'players' }],
  });

  if (!game) {
    throw new NotFoundException(`Game with ID "${gameId}" not found`);
  }

  if (game.state !== GameState.WAITING) {
    console.log(game.state + " contra lo que dice GameState "+ GameState.WAITING);
    throw new BadRequestException('Cannot join a game that is not in WAITING state');
  }

  const user = await this.userModel.findByPk(userId);

  if (!user) {
    throw new NotFoundException(`User with ID "${userId}" not found`);
  }

  const alreadyJoined = game.players.find((player) => player.id === userId);
  if (alreadyJoined) {
    throw new BadRequestException('User already joined this game');
  }

  const userGames = await this.gameModel.findAll({
    include: [
      {
        model: User,
        as: 'players',
        attributes: ['id', 'fullName'],
        where: { id: userId },
        through: { attributes: [] },
      },
    ],
  });

  const activeGame = userGames.find(
    (g) => g.state === GameState.WAITING || g.state === GameState.IN_PROGRESS,
  );

  if (activeGame) {
    throw new BadRequestException(
      `User is already in another active game (${activeGame.name})`,
    );
  }

  if (game.players.length >= game.maxPlayers) {
    throw new BadRequestException('Game is full');
  }

  await game.$add('players', user);

  const updatedGame = await this.gameModel.findByPk(gameId, {
    include: [{ model: User, as: 'players', attributes: ['username', 'fullName'] }], 
              
  });

  return {
    message: `User ${user.fullName} has joined the game ${game.name}`,
    players: updatedGame ? updatedGame.players : [],
  };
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
    // const finalScore = {};
    // for (const player of game.players) {
    //   // Para este ejercicio, asignamos un puntaje aleatorio entre 1 y 100
    //   finalScore[player] = Math.floor(Math.random() * 100) + 1;
    // }

    //game.score = finalScore;
    game.state = 'finished';

    return game.save();
  }
}

