import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { CreateUserDto } from './dtos/create-user.dto';
import { User } from './user.entity';

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private repo: Repository<User>) {}

  async createUser(userDto: CreateUserDto) {
    const isUserExist = await this.repo.findOne({
      where: { email: userDto.email },
    });

    if (isUserExist) {
      throw new BadRequestException('User already exists');
    }

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(userDto.password, salt);

    userDto.password = hash;
    const user = this.repo.create(userDto);

    return this.repo.save(user);
  }

  findOne(id: User['id']) {
    return this.repo.findOne({ where: { id } });
  }

  findAll(email?: User['email']) {
    return this.repo.find({ where: { email } });
  }

  findByEmail(email: User['email']) {
    return this.repo.findOne({ where: { email } });
  }

  async update(id: User['id'], attrs: Partial<User>) {
    const user = await this.findOne(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (attrs.password) {
      const salt = await bcrypt.genSalt(10);
      const hash = await bcrypt.hash(attrs.password, salt);
      attrs.password = hash;
    }

    Object.assign(user, attrs);
    return this.repo.save(user);
  }

  async remove(id: User['id']) {
    const user = await this.findOne(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return this.repo.remove(user);
  }
}
