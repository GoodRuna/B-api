import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { IUser } from '../interfaces/user.model.interfaces';

@Entity('users')
export class User implements IUser {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ unique: true, type: 'bigint' })
  telegramId!: number;

  @Column({ unique: true })
  username!: string;

  @CreateDateColumn()
  createdAt!: Date;
}
