import {
  Inject,
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import * as memberRepository from './interfaces/room-member-repository.interface';
import { CreateRoomMemberDto } from './dto/create-room-member.dto';
import { IRoomMember } from './interfaces/room-member-model.interface';

export const ROOM_MEMBER_REPOSITORY_TOKEN = 'ROOM_MEMBER_REPOSITORY';

@Injectable()
export class RoomMemberService {
  constructor(
    @Inject(ROOM_MEMBER_REPOSITORY_TOKEN)
    private readonly memberRepository: memberRepository.IRoomMemberRepository,
  ) {}

  async createJoinRequest(dto: CreateRoomMemberDto): Promise<IRoomMember> {
    const existing = await this.memberRepository.findByRoomAndUser(
      dto.roomId,
      dto.userId,
    );
    if (existing) {
      throw new BadRequestException(
        'Вы уже отправили заявку или уже участник этой комнаты',
      );
    }
    return this.memberRepository.create({
      roomId: dto.roomId,
      userId: dto.userId,
      role: 'member',
      status: 'pending',
    });
  }

  async approveMember(memberId: number): Promise<IRoomMember> {
    const member = await this.memberRepository.findById(memberId);
    if (!member) throw new NotFoundException('Заявка не найдена');
    if (member.status !== 'pending')
      throw new BadRequestException('Эта заявка уже обработана');
    return this.memberRepository.updateStatus(memberId, 'approved');
  }

  async rejectMember(memberId: number): Promise<IRoomMember | null> {
    const member = await this.memberRepository.findById(memberId);
    if (!member) throw new NotFoundException('Заявка не найдена');
    return this.memberRepository.updateStatus(memberId, 'rejected');
  }

  async getPendingRequests(roomId: string): Promise<IRoomMember[]> {
    return this.memberRepository.findPendingByRoom(roomId);
  }

  async getRoomMembers(roomId: string): Promise<IRoomMember[]> {
    return this.memberRepository.findByRoom(roomId);
  }

  async isUserMemberOfRoom(userId: number, roomId: string): Promise<boolean> {
    const member = await this.memberRepository.findByRoomAndUser(
      roomId,
      userId,
    );
    return member?.status === 'approved';
  }

  async getRoomForUser(userId: number): Promise<IRoomMember | null> {
    const members = await this.memberRepository.findByUser(userId);
    return members.find((m) => m.status === 'approved') || null;
  }
}
