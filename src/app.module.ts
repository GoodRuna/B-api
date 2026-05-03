import { Module } from '@nestjs/common';
import { UserModule } from './user/user.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user/entities/user.entity';
import { TelegramModule } from './telegram/telegram.module';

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
          entities: [User],
          synchronize: true, // только для разработки
        };
      },
      inject: [ConfigService],
    }),
    UserModule,
    TelegramModule,
  ],
})
export class AppModule {}
