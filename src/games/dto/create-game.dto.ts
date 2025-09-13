// src/games/dto/create-game.dto.ts
import { IsNotEmpty, IsString, IsNumber, Min, IsObject, IsOptional } from 'class-validator';

export enum GameState {
  WAITING = 'waiting',
  IN_PROGRESS = 'in_progress',
  FINISHED = 'finished',
}

export class CreateGameDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsNumber()
  @Min(2) // El número de jugadores debe ser al menos 2
  maxPlayers: number;

  @IsString()
  userId?: string; // ID del usuario que crea el juego


  @IsString()
  @IsOptional()
  state: 'waiting' | 'in_progress' | 'finished'; // Estado inicial del juego

  @IsObject()
  @IsOptional()
  score?: Record<string, any>; // Puntuaciones iniciales (opcional)
}