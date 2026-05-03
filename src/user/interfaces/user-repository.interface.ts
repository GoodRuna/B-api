import { IUser } from './user.model.interfaces';

export interface IUserRepository {
  findByTelegramId(telegramId: number): Promise<IUser | null>;
  create(data: { telegramId: number; username?: string }): Promise<IUser>;
}
