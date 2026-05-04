import { Module } from '@nestjs/common';
import { ROOM_REPOSITORY_TOKEN, RoomService } from './room.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Room } from './entities/room.entity';
import { TypeOrmRoomRepository } from './repositories/typeorm-room.repository';

@Module({
  imports: [TypeOrmModule.forFeature([Room])],
  providers: [
    RoomService,
    {
      provide: ROOM_REPOSITORY_TOKEN,
      useClass: TypeOrmRoomRepository,
    },
  ],
  exports: [RoomService],
})
export class RoomModule {}
