import { Order } from '@/domain/order';

export interface IOrderRepository {
  getAll(): Promise<Order[]>;
  save(order: Order): Promise<void>;
}