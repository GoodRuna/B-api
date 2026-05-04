import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IRoomMemberRepository } from '../interfaces/room-member-repository.interface';
import { RoomMember } from '../entities/room-member.entity';
import { IRoomMember } from '../interfaces/room-member-model.interface';

@Injectable()
export class TypeOrmRoomMemberRepository implements IRoomMemberRepository {
  constructor(
    @InjectRepository(RoomMember)
    private readonly repository: Repository<RoomMember>,
  ) {}

  async create(data: {
    roomId: string;
    userId: number;
    role: 'member';
    status: 'pending';
  }): Promise<IRoomMember> {
    const member = this.repository.create(data);
    return this.repository.save(member);
  }

  async findByRoomAndUser(
    roomId: string,
    userId: number,
  ): Promise<IRoomMember | null> {
    return this.repository.findOne({ where: { roomId, userId } });
  }

  async findByRoom(roomId: string): Promise<IRoomMember[]> {
    return this.repository.find({ where: { roomId } });
  }

  async findByUser(userId: number): Promise<IRoomMember[]> {
    return this.repository.find({ where: { userId } });
  }

  async findPendingByRoom(roomId: string): Promise<IRoomMember[]> {
    return this.repository.find({ where: { roomId, status: 'pending' } });
  }

  async updateStatus(
    id: number,
    status: 'approved' | 'rejected',
  ): Promise<IRoomMember> {
    await this.repository.update(id, { status });
    const updated = await this.repository.findOne({ where: { id } });
    if (!updated) {
      throw new Error(`RoomMember with id ${id} not found after update`);
    }
    return updated;
  }

  async findById(id: number): Promise<IRoomMember | null> {
    return this.repository.findOne({ where: { id } });
  }
}
