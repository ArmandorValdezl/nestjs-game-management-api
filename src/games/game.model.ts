// src/games/game.model.ts
import { Model, Table, Column, DataType } from 'sequelize-typescript';

@Table({
  tableName: 'games',
  timestamps: true,
})
export class Game extends Model<Game> {

  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  declare id: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  declare name: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare maxPlayers: number;

  @Column({
    type: DataType.ARRAY(DataType.STRING),
    allowNull: false,
    defaultValue: [], // <-- El valor por defecto es crucial
  })
  declare players: string[]; // <-- Sigue siendo un arreglo de strings

  @Column({
    type: DataType.ENUM('waiting', 'in_progress', 'finished'),
    allowNull: false,
    defaultValue: 'waiting',
  })
  declare state: string;

  @Column({
    type: DataType.JSONB,
    defaultValue: {},
    allowNull: false,
  })
  declare score: object;

}