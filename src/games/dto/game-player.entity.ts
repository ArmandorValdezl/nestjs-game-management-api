// src/games/dto/game-player.entity.ts

import { Model, Table, Column, ForeignKey, DataType } from 'sequelize-typescript';
import { Game } from '../game.model';
import { User } from '../../users/entities/user.entity';

@Table
export class GamePlayer extends Model {
    @ForeignKey(() => Game)
    @Column({
        type: DataType.UUID, // <--- CAMBIO IMPORTANTE
        allowNull: false,
    })
    declare gameId: string; // <--- CAMBIO IMPORTANTE

    
    @ForeignKey(() => User)
    @Column({
        type: DataType.INTEGER,
        allowNull: false,
    })
    declare userId: number; // <-- Esta ya estaba bien
}