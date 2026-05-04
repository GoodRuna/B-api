import { Entity, Column, PrimaryGeneratedColumn, Index } from 'typeorm';
import { ICategory } from '../interfaces/category-model.interface';

@Entity('categories')
@Index(['roomId', 'name'], { unique: true })
export class Category implements ICategory {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ nullable: true, type: 'varchar' })
  roomId!: string | null;

  @Column()
  name!: string;

  @Column({ default: false })
  isPredefined!: boolean;
}
