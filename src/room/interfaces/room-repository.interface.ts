import { IRoom } from './room-model.interface';

export interface IRoomRepository {
  create(data: { name: string; ownerId: number }): Promise<IRoom>;
  findById(id: string): Promise<IRoom | null>;
  findByOwnerId(ownerId: number): Promise<IRoom[] | null>;
}
