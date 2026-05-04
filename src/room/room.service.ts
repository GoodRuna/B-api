import { Inject, Injectable } from '@nestjs/common';
import * as roomRepositoryInterface from './interfaces/room-repository.interface';
import { CreateRoomDto } from './dto/create-room.dto';
import { IRoom } from './interfaces/room-model.interface';

export const ROOM_REPOSITORY_TOKEN = 'ROOM_REPOSITORY';

@Injectable()
export class RoomService {
  constructor(
    @Inject(ROOM_REPOSITORY_TOKEN)
    private readonly roomRepository: roomRepositoryInterface.IRoomRepository,
  ) {}

  async createRoom(dto: CreateRoomDto): Promise<IRoom> {
    return this.roomRepository.create(dto);
  }

  async getRoomById(id: string): Promise<IRoom | null> {
    return this.roomRepository.findById(id);
  }

  async getUserRooms(ownerId: number): Promise<IRoom[] | null> {
    return this.roomRepository.findByOwnerId(ownerId);
  }
}
