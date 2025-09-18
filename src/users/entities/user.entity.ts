// src /users/entity/user.entity.ts

import { Model, Table, DataType, Column, BelongsToMany, PrimaryKey, AutoIncrement } from 'sequelize-typescript';
import { Game } from 'src/games/game.model';
import { GamePlayer } from 'src/games/dto/game-player.entity';
import { UserRole } from '../interfaces/userRole.interface';

@Table({ tableName: 'Users' })
export class User extends Model {
  @PrimaryKey // Es buena práctica definir explícitamente la PK
  @AutoIncrement
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare id: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    unique: true,
  })
  declare username: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  declare fullName: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    unique: true,
  })
  declare email: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  declare password: string;

  @Column({
    type: DataType.ARRAY(DataType.ENUM(UserRole.ADMIN, UserRole.PLAYER)),
    allowNull: false,
  })
  role: UserRole[];

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  })
  declare isActive: boolean;

  @BelongsToMany(() => Game, () => GamePlayer)
  declare games: Game[];
}