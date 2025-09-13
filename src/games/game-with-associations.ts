import { Game } from './game.model';
import { User } from 'src/users/entities/user.entity';

export interface GameWithAssociations extends Game {
  addPlayer(user: User, options?: any): Promise<void>;
  // Puedes agregar otros métodos de asociación si los usas
}
