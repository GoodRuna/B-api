import { Inject, Injectable } from '@nestjs/common';
import * as userRepositoryInterface from './interfaces/user-repository.interface';
import { CreateUserDto } from './dto/create-user.dto';
import { IUser } from './interfaces/user.model.interfaces';

export const USER_REPOSITORY_TOKEN = 'USER_REPOSITORY';

@Injectable()
export class UserService {
  constructor(
    @Inject(USER_REPOSITORY_TOKEN)
    private readonly userRepository: userRepositoryInterface.IUserRepository,
  ) {}

  async findByTelegramId(telegramId: number): Promise<IUser | null> {
    return this.userRepository.findByTelegramId(telegramId);
  }

  async findOrCreate(dto: CreateUserDto): Promise<IUser> {
    let user = await this.userRepository.findByTelegramId(dto.telegramId);
    if (!user) {
      user = await this.userRepository.create({
        telegramId: dto.telegramId,
        username: dto.username,
      });
    }
    return user;
  }
}
