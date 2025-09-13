// src/games/dto/join-game.dto.ts
import { IsNotEmpty, IsString } from 'class-validator';


export class JoinGameDto {
  @IsNotEmpty()
  @IsString()
  userId: number;
}