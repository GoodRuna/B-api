import { Injectable } from '@nestjs/common';
import { InjectBot } from 'nestjs-telegraf';
import { Telegraf, Context } from 'telegraf';
import { UserService } from '../user/user.service';
import { IUser } from '../user/interfaces/user.model.interfaces';
import { RoomService } from '../room/room.service';
import { RoomMemberService } from '../room-member/room-member.service';
import { CategoryService } from '../category/category.service';

@Injectable()
export class TelegramService {
  constructor(
    @InjectBot() private readonly bot: Telegraf<Context>,
    private readonly userService: UserService,
    private readonly roomService: RoomService,
    private readonly roomMemberService: RoomMemberService,
    private readonly categoryService: CategoryService,
  ) {
    this.setupHandlers();
  }

  private setupHandlers() {
    this.bot.start(async (ctx) => {
      const from = ctx.from;
      if (!from) return;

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
    this.bot.command('join_room', async (ctx) => {
      const from = ctx.from;
      if (!from) return;
      const user = await this.userService.findByTelegramId(from.id);
      if (!user) {
        await ctx.reply('Сначала /start');
        return;
      }
      const args = ctx.message.text.split(' ');
      const roomId = args[1];
      if (!roomId) {
        await ctx.reply('Укажите ID комнаты. Пример: /join_room c9d3f2a1-...');
        return;
      }
      try {
        const request = await this.roomMemberService.createJoinRequest({
          roomId,
          userId: user.id,
        });
        await ctx.reply(
          `Заявка на вступление в комнату отправлена. Номер заявки: ${request.id}`,
        );
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Неизвестная ошибка';
        await ctx.reply(message);
      }
    });

    this.bot.command('approve', async (ctx) => {
      const from = ctx.from;
      if (!from) return;
      const user = await this.userService.findByTelegramId(from.id);
      if (!user) {
        await ctx.reply('Сначала зарегистрируйтесь через /start');
        return;
      }

      const rooms = await this.roomService.getUserRooms(user.id);
      if (!rooms || rooms.length === 0) {
        await ctx.reply('Вы не являетесь владельцем ни одной комнаты.');
        return;
      }

      // Для простоты берём первую комнату (если у владельца их несколько)
      //const room = rooms[0];
      const args = ctx.message.text.split(' ');
      const memberId = parseInt(args[1]);
      if (isNaN(memberId)) {
        await ctx.reply('Укажите ID заявки. Пример: /approve 5');
        return;
      }

      try {
        const updated = await this.roomMemberService.approveMember(memberId);
        // Используем обратные кавычки для интерполяции
        await ctx.reply(`Пользователь ${updated.userId} добавлен в комнату.`);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Ошибка при одобрении';
        await ctx.reply(message);
      }
    });

    this.bot.command('members', async (ctx) => {
      // Показать участников комнаты пользователя
      const from = ctx.from;
      if (!from) return;
      const user = await this.userService.findByTelegramId(from.id);
      if (!user) {
        await ctx.reply('Сначала /start');
        return;
      }
      // Найти комнату, где пользователь одобрен
      const members = await this.roomMemberService.getRoomForUser(user.id);
      if (!members) {
        await ctx.reply('Вы не состоите ни в одной комнате.');
        return;
      }
      const allMembers = await this.roomMemberService.getRoomMembers(
        members.roomId,
      );
      const approved = allMembers.filter((m) => m.status === 'approved');
      const list = approved
        .map((m) => `- ID пользователя: ${m.userId}`)
        .join('\n');
      await ctx.reply(`Участники комнаты:\n${list}`);
    });
    this.bot.command('categories', async (ctx) => {
      const from = ctx.from;
      if (!from) return;
      const user = await this.userService.findByTelegramId(from.id);
      if (!user) {
        await ctx.reply('Сначала /start');
        return;
      }
      const membership = await this.roomMemberService.getRoomForUser(user.id);
      if (!membership) {
        await ctx.reply('Вы не состоите ни в одной комнате');
        return;
      }
      const categories = await this.categoryService.getCategoriesForRoom(
        membership.roomId,
      );
      const list = categories
        .map((c) => `- ${c.name}${c.isPredefined ? ' (общая)' : ''}`)
        .join('\n');
      await ctx.reply(`📂 Категории:\n${list}`);
    });
    this.bot.command('add_category', async (ctx) => {
      const from = ctx.from;
      if (!from) return;
      const user = await this.userService.findByTelegramId(from.id);
      if (!user) {
        await ctx.reply('Сначала /start');
        return;
      }
      const membership = await this.roomMemberService.getRoomForUser(user.id);
      if (!membership) {
        await ctx.reply('Вы не состоите ни в одной комнате');
        return;
      }
      const args = ctx.message.text.split(' ');
      args.shift();
      const name = args.join(' ');
      if (!name) {
        await ctx.reply(
          'Укажите название категории. Пример: /add_category Кафе',
        );
        return;
      }
      try {
        const category = await this.categoryService.createRoomCategory(
          membership.roomId,
          name,
        );
        await ctx.reply(`✅ Категория "${category.name}" создана`);
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Ошибка';
        await ctx.reply(`❌ ${message}`);
      }
    });
  }
}
