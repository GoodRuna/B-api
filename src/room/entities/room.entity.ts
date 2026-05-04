import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { IRoom } from '../interfaces/room-model.interface';

@Entity('rooms')
export class Room implements IRoom {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: false })
  name!: string;

  @Column()
  ownerId!: number;

  @CreateDateColumn()
  createdAt!: Date;
}
