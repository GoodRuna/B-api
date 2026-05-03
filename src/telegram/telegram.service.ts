import { Injectable } from '@nestjs/common';
import { InjectBot } from 'nestjs-telegraf';
import { Telegraf, Context } from 'telegraf';
import { UserService } from '../user/user.service';
import { IUser } from '../user/interfaces/user.model.interfaces';

@Injectable()
export class TelegramService {
  constructor(
    @InjectBot() private readonly bot: Telegraf<Context>,
    private readonly userService: UserService,
  ) {
    this.setupHandlers();
  }

  private setupHandlers() {
    this.bot.start(async (ctx) => {
      const from = ctx.from;
      if (!from) return;

      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      const user: IUser = await this.userService.findOrCreate({
        telegramId: from.id,
        username: from.username,
      });

      await ctx.reply(
        `Привет, ${from.first_name || 'пользователь'}! Твой ID: ${user.id}. Регистрация пройдена.`,
      );
    });
  }
}
