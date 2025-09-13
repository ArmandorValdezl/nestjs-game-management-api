import {
  Model,
  Table,
  Column,
  DataType,
  BelongsToMany,
  PrimaryKey,
  Default,
} from 'sequelize-typescript';
import { User } from '../users/entities/user.entity';
import { GamePlayer } from './dto/game-player.entity';

@Table({
  tableName: 'games',
  timestamps: true,
})
export class Game extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column({
    type: DataType.UUID,
    allowNull: false,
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
    field: 'state',
    type: DataType.ENUM('waiting', 'in_progress', 'finished'),
    allowNull: false,
    defaultValue: 'waiting',
  })
  declare state: 'waiting' | 'in_progress' | 'finished';

  @Column({
    type: DataType.JSONB,
    allowNull: true,
  })
  declare score: object | null;

  @BelongsToMany(() => User, () => GamePlayer)
  declare players: User[]; // <-- ¡AÑADIDO 'declare'!
}