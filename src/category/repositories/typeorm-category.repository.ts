import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ICategoryRepository } from '../interfaces/category-repository.interface';
import { Category } from '../entities/category.entity';
import { ICategory } from '../interfaces/category-model.interface';
import { IsNull } from 'typeorm';

@Injectable()
export class TypeOrmCategoryRepository implements ICategoryRepository {
  constructor(
    @InjectRepository(Category)
    private readonly repository: Repository<Category>,
  ) {}

  async create(data: {
    roomId: string | null;
    name: string;
    isPredefined?: boolean;
  }): Promise<ICategory> {
    const category = this.repository.create({
      roomId: data.roomId,
      name: data.name,
      isPredefined: data.isPredefined || false,
    });
    return this.repository.save(category);
  }

  async findById(id: number): Promise<ICategory | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findGlobal(): Promise<ICategory[]> {
    return this.repository.find({ where: { roomId: IsNull() } });
  }

  async findByRoom(roomId: string): Promise<ICategory[]> {
    return this.repository.find({ where: { roomId } });
  }

  async findByNameAndRoom(
    name: string,
    roomId: string | null,
  ): Promise<ICategory | null> {
    return this.repository.findOne({
      where: { name, roomId: roomId === null ? IsNull() : roomId },
    });
  }

  async delete(id: number): Promise<void> {
    await this.repository.delete(id);
  }
}
