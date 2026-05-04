import { ICategory } from './category-model.interface';

export interface ICategoryRepository {
  create(data: {
    roomId: string | null;
    name: string;
    isPredefined?: boolean;
  }): Promise<ICategory>;
  findById(id: number): Promise<ICategory | null>;
  findGlobal(): Promise<ICategory[]>;
  findByRoom(roomId: string): Promise<ICategory[]>;
  findByNameAndRoom(
    name: string,
    roomId: string | null,
  ): Promise<ICategory | null>;
  delete(id: number): Promise<void>;
}
