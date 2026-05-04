import { Module } from '@nestjs/common';
import { UserModule } from './user/user.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user/entities/user.entity';
import { TelegramModule } from './telegram/telegram.module';
import { RoomModule } from './room/room.module';
import { Room } from './room/entities/room.entity';
import { RoomMemberModule } from './room-member/room-member.module';
import { RoomMember } from './room-member/entities/room-member.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: '.env' }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        const url = configService.get('DATABASE_URL');
        console.log('DATABASE_URL from .env:', url);
        return {
          type: 'postgres',
          url: configService.get('DATABASE_URL'),
          entities: [User, Room, RoomMember],
          synchronize: true, // только для разработки
        };
      },
      inject: [ConfigService],
    }),
    UserModule,
    TelegramModule,
    RoomModule,
    RoomMemberModule,
  ],
})
export class AppModule {}
