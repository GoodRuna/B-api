export interface IRoomMember {
  id: number;
  roomId: string;
  userId: number;
  role: 'owner' | 'member';
  status: 'pending' | 'approved' | 'rejected';
  joinedAt: Date;
}
