// src/games/dto/create-game.dto.ts
import { IsNotEmpty, IsString, IsNumber, Min } from 'class-validator';

export class CreateGameDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsNumber()
  @Min(2) // El número de jugadores debe ser al menos 2
  maxPlayers: number;
}