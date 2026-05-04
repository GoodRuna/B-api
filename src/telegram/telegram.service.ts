import { Injectable } from '@nestjs/common';
import { InjectBot } from 'nestjs-telegraf';
import { Telegraf, Context } from 'telegraf';
import { UserService } from '../user/user.service';
import { IUser } from '../user/interfaces/user.model.interfaces';
import { RoomService } from '../room/room.service';

@Injectable()
export class TelegramService {
  constructor(
    @InjectBot() private readonly bot: Telegraf<Context>,
    private readonly userService: UserService,
    private readonly roomService: RoomService,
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
    this.bot.command('create_room', async (ctx) => {
      const from = ctx.from;
      if (!from) return;

      // 1. Найти пользователя по telegramId
      const user = await this.userService.findByTelegramId(from.id);
      if (!user) {
        await ctx.reply('Сначала зарегистрируйтесь с помощью /start');
        return;
      }

      // 2. Получить название комнаты из аргументов команды
      const messageText = ctx.message.text;
      const args = messageText.split(' ');
      args.shift(); // удаляем '/create_room'
      const roomName = args.join(' ');

      if (!roomName) {
        await ctx.reply(
          'Укажите название комнаты. Пример: /create_room Семья Ивановых',
        );
        return;
      }

      // 3. Создать комнату
      try {
        const room = await this.roomService.createRoom({
          name: roomName,
          ownerId: user.id,
        });
        await ctx.reply(
          `✅ Комната "${room.name}" создана!\nID комнаты: \`${room.id}\``,
          {
            parse_mode: 'Markdown',
          },
        );
      } catch (error) {
        console.error(error);
        await ctx.reply('❌ Не удалось создать комнату. Попробуйте позже.');
      }
    });
  }
}
