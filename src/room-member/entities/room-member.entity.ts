import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  Index,
} from 'typeorm';
import { IRoomMember } from '../interfaces/room-member-model.interface';

@Entity('room_members')
@Index(['roomId', 'userId'], { unique: true }) // один пользователь — одна заявка/участие в комнате
export class RoomMember implements IRoomMember {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  roomId!: string;

  @Column()
  userId!: number;

  @Column({ type: 'varchar', default: 'member' })
  role!: 'owner' | 'member';

  @Column({ type: 'varchar', default: 'pending' })
  status!: 'pending' | 'approved' | 'rejected';

  @CreateDateColumn()
  joinedAt!: Date;
}
