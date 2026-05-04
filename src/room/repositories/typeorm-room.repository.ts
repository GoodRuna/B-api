import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Room } from '../entities/room.entity';
import { Repository } from 'typeorm';
import { IRoom } from '../interfaces/room-model.interface';
import { IRoomRepository } from '../interfaces/room-repository.interface';

@Injectable()
export class TypeOrmRoomRepository implements IRoomRepository {
  constructor(
    @InjectRepository(Room)
    private readonly repository: Repository<Room>,
  ) {}

  async create(data: { name: string; ownerId: number }): Promise<IRoom> {
    const room = this.repository.create(data);
    return this.repository.save(room);
  }

  async findById(id: string): Promise<IRoom | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findByOwnerId(ownerId: number): Promise<IRoom[]> {
    return this.repository.find({ where: { ownerId } });
  }
}
