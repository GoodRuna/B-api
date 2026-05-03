import { Injectable } from '@nestjs/common';
import { IUserRepository } from '../interfaces/user-repository.interface';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../entities/user.entity';
import { Repository } from 'typeorm';
import { IUser } from '../interfaces/user.model.interfaces';

@Injectable()
export class TypeOrmUserRepository implements IUserRepository {
  constructor(
    @InjectRepository(User)
    private readonly repository: Repository<User>,
  ) {}

  async findByTelegramId(telegramId: number): Promise<IUser | null> {
    return this.repository.findOne({ where: { telegramId } });
  }

  async create(data: {
    telegramId: number;
    username?: string;
  }): Promise<IUser> {
    const user = this.repository.create(data);
    return this.repository.save(user);
  }
}
