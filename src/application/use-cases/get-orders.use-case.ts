import { injectable, inject } from 'tsyringe';
import { IOrderRepository } from '@/application/ports/order-repository.port';
import { Order } from '@/domain/order';
import { OrderTokens } from '@/shared/constants';

@injectable()
export class GetOrdersUseCase {
  constructor(
    @inject(OrderTokens.ORDER_REPOSITORY) private readonly orderRepository: IOrderRepository
  ) {}

  async execute(): Promise<Order[]> {
    return this.orderRepository.getAll();
  }
}