import { Module } from '@nestjs/common';
import { TelegrafModule } from 'nestjs-telegraf';
import { ConfigService } from '@nestjs/config';
import { TelegramService } from './telegram.service';
import { UserModule } from '../user/user.module';
import { RoomModule } from '../room/room.module';
import { RoomMemberModule } from '../room-member/room-member.module';
import { CategoryModule } from '../category/category.module';

@Module({
  imports: [
    TelegrafModule.forRootAsync({
      useFactory: (configService: ConfigService) => {
        const token = configService.get<string>('TELEGRAM_BOT_TOKEN');
        if (!token) {
          throw new Error('TELEGRAM_BOT_TOKEN no set in .env');
        }
        return { token };
      },
      inject: [ConfigService],
    }),
    UserModule,
    RoomModule,
    RoomMemberModule,
    CategoryModule,
  ],
  providers: [TelegramService],
})
export class TelegramModule {}
