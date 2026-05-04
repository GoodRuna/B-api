import {
  Inject,
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import * as categoryRepositoryInterface from './interfaces/category-repository.interface';
import { ICategory } from './interfaces/category-model.interface';

export const CATEGORY_REPOSITORY_TOKEN = 'CATEGORY_REPOSITORY';

@Injectable()
export class CategoryService {
  constructor(
    @Inject(CATEGORY_REPOSITORY_TOKEN)
    private readonly categoryRepository: categoryRepositoryInterface.ICategoryRepository,
  ) {}

  async createGlobalCategory(name: string): Promise<ICategory> {
    const existing = await this.categoryRepository.findByNameAndRoom(
      name,
      null,
    );
    if (existing) throw new BadRequestException('Категория уже существует');
    return this.categoryRepository.create({
      roomId: null,
      name,
      isPredefined: false,
    });
  }

  async createRoomCategory(roomId: string, name: string): Promise<ICategory> {
    const existing = await this.categoryRepository.findByNameAndRoom(
      name,
      roomId,
    );
    if (existing)
      throw new BadRequestException('Категория уже существует в этой комнате');
    return this.categoryRepository.create({
      roomId,
      name,
      isPredefined: false,
    });
  }

  async getCategoriesForRoom(roomId: string): Promise<ICategory[]> {
    const global = await this.categoryRepository.findGlobal();
    const roomSpecific = await this.categoryRepository.findByRoom(roomId);
    return [...global, ...roomSpecific];
  }

  async deleteCategory(id: number, isOwner: boolean = false): Promise<void> {
    const category = await this.categoryRepository.findById(id);
    if (!category) throw new NotFoundException('Категория не найдена');
    if (category.isPredefined)
      throw new BadRequestException(
        'Нельзя удалить предустановленную категорию',
      );
    if (category.roomId && !isOwner)
      throw new BadRequestException(
        'Только владелец комнаты может удалить категорию',
      );
    await this.categoryRepository.delete(id);
  }

  async seedGlobalCategories(): Promise<void> {
    const globalNames = [
      'Продукты',
      'Одежда',
      'Развлечения',
      'Транспорт',
      'Здоровье',
      'Другое',
    ];
    for (const name of globalNames) {
      const existing = await this.categoryRepository.findByNameAndRoom(
        name,
        null,
      );
      if (!existing) {
        await this.categoryRepository.create({
          roomId: null,
          name,
          isPredefined: true,
        });
      }
    }
  }
}
