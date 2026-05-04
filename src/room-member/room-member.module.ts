import { Module } from '@nestjs/common';
import {
  ROOM_MEMBER_REPOSITORY_TOKEN,
  RoomMemberService,
} from './room-member.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RoomMember } from './entities/room-member.entity';
import { TypeOrmRoomMemberRepository } from './repositories/typeorm-room-member.repository';

@Module({
  imports: [TypeOrmModule.forFeature([RoomMember])],
  providers: [
    RoomMemberService,
    {
      provide: ROOM_MEMBER_REPOSITORY_TOKEN,
      useClass: TypeOrmRoomMemberRepository,
    },
  ],
  exports: [RoomMemberService],
})
export class RoomMemberModule {}
