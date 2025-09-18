// srx/users/users.service.ts

import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { LoginUserDto } from './dto/login-user.dto'
import { User } from './entities/user.entity';
import { UserRole } from './interfaces/userRole.interface';
import { JwtPayload } from './interfaces/jwt-payload.interface';
import { JwtService } from '@nestjs/jwt';
import { BadRequestException, InternalServerErrorException, Logger } from '@nestjs/common';
import { NotFoundException } from '@nestjs/common';
import * as bcrypt  from 'bcrypt';

@Injectable()
export class UsersService {
  private readonly logger = new Logger('UsersService');

  constructor(

    @InjectModel(User)
    private userModel: typeof User & {
      create: (values?: object, options?: object) => Promise<User>;
      findOne: (options?: object) => Promise<User | null>;
    },

    private readonly jwtService: JwtService,

  ) {}

  async create(createUserDto: CreateUserDto) {
    const { username, fullname, email, password } = createUserDto;
    try {
      const newUser = await this.userModel.create({
        username: username,
        password: bcrypt.hashSync(password, 16),
        fullName: fullname,
        email: email,
        role: [UserRole.PLAYER],
        isActive: true,

      });

      return {
        message: 'User created successfully',

        id: newUser.id,
        fullname: newUser.fullName,
        username: newUser.username,


      };

    } catch (error) {
      this.handleDBException(error);
    }
    
    // return 'This action adds a new user';
  }

  async login(loginUserDto: LoginUserDto) {
    const { username, password } = loginUserDto;
    const user= await this.userModel.findOne({
      where: {
        isActive: true,
        username: username,
        
      }

    })
      if (!user) {
        throw new UnauthorizedException('Invalid credentials');

      }

      if (!bcrypt.compareSync(password, user.password)) {
        throw new UnauthorizedException('Invalid credentials');
      }

    return{
      token: this.getJwtToken({
        id: user.id,
      }),
      user:{
        id: user.id,
        fullname: user.fullName,
        email: user.email,
      }
      
    }
  }

  async findAll() {
    const users = await this.userModel.findAll();
    return users;
  }

  async findOne(id: number) {
    const user = await this.userModel.findOne({  where: { id: id,} });
    if (!user) {
      throw new NotFoundException(`User with id: #${id} not found`);
    }
    const { password, ...userData } = user.get({ plain: true });

    return userData;
  }
// --- MÉTODO PARA ACTUALIZAR USUARIOS ---
async update(id: number, updateUserDto: UpdateUserDto): Promise<{ message: string }> {
    // 1. Buscar el usuario por su ID
    const user = await this.userModel.findByPk(id);

    // 2. Si no se encuentra, lanzar un error
    if (!user) {
      throw new NotFoundException(`Usuario con ID "${id}" no encontrado.`);
    }

    // 3. Aplicar los cambios y guardar en la base de datos
    // El método update de Sequelize es perfecto para esto, ya que solo actualiza los campos proporcionados.
    await user.update(updateUserDto);

    // 4. Devolver el usuario actualizado
    return { message: `User with ID ${id} Updated successfully.` };;
  }


  async remove(id: number): Promise<{ message: string }> { 
  const user = await this.userModel.findByPk(id);

  if (!user) {
    throw new NotFoundException(`User with ID "${id}" not found.`);
  }

  await user.destroy();

  // Devolvemos el objeto con el mensaje de éxito
  return { message: `User with ID ${id} deleted successfully.` };
}


  private getJwtToken(payload: JwtPayload) {
    return this.jwtService.sign(payload);
  }

  private handleDBException(error: any) {
    this.logger.error(error); // Imprimimos el error completo para fines de depuración

    if (error.name === 'SequelizeUniqueConstraintError') {
      // El error de unicidad tiene una propiedad 'fields' que te dice qué campos fallaron
      const uniqueFields = Object.keys(error.fields).join(', ');
      throw new BadRequestException(`Los siguientes campos deben ser únicos: ${uniqueFields}`);
    }

    // Para cualquier otro tipo de error de la base de datos
    throw new InternalServerErrorException('Algo salió mal en el servidor.');
  }
}
