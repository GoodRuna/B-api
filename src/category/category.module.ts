import { Module, OnApplicationBootstrap } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Category } from './entities/category.entity';
import { CategoryService, CATEGORY_REPOSITORY_TOKEN } from './category.service';
import { TypeOrmCategoryRepository } from './repositories/typeorm-category.repository';

@Module({
  imports: [TypeOrmModule.forFeature([Category])],
  providers: [
    CategoryService,
    {
      provide: CATEGORY_REPOSITORY_TOKEN,
      useClass: TypeOrmCategoryRepository,
    },
  ],
  exports: [CategoryService],
})
export class CategoryModule implements OnApplicationBootstrap {
  constructor(private readonly categoryService: CategoryService) {}
  async onApplicationBootstrap() {
    await this.categoryService.seedGlobalCategories();
    console.log('✅ Глобальные категории добавлены');
  }
}
