import { IRoomMember } from './room-member-model.interface';

export interface IRoomMemberRepository {
  create(data: {
    roomId: string;
    userId: number;
    role: 'member';
    status: 'pending';
  }): Promise<IRoomMember>;
  findByRoomAndUser(
    roomId: string,
    userId: number,
  ): Promise<IRoomMember | null>;
  findByRoom(roomId: string): Promise<IRoomMember[]>;
  findByUser(userId: number): Promise<IRoomMember[]>;
  findPendingByRoom(roomId: string): Promise<IRoomMember[]>;
  updateStatus(
    id: number,
    status: 'approved' | 'rejected',
  ): Promise<IRoomMember>;
  findById(id: number): Promise<IRoomMember | null>;
}
