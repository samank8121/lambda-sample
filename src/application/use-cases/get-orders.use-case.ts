import { injectable, inject } from 'tsyringe';
import { IOrderRepository } from '@/application/ports/order-repository.port';
import { Order } from '@/domain/order';

@injectable()
export class GetOrdersUseCase {
  constructor(
    @inject('IOrderRepository') private readonly orderRepository: IOrderRepository
  ) {}

  async execute(): Promise<Order[]> {
    return this.orderRepository.getAll();
  }
}