import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { CreateUserDto } from '../dtos/create-user.dto';
import { UsersService } from '../users.service';

@Injectable()
export class AuthService {
  constructor(private usersService: UsersService) {}

  async signup(userDto: CreateUserDto) {
    const isUserExist = await this.usersService.findByEmail(userDto.email);

    if (isUserExist) {
      throw new BadRequestException('User already exists');
    }

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(userDto.password, salt);
    userDto.password = hash;

    const user = this.usersService.createUser(userDto);

    return user;
  }

  async signin(email: string, password: string) {
    const user = await this.usersService.findByEmail(email);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new BadRequestException('Invalid credentials');
    }

    return user;
  }
}
