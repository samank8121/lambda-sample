import { injectable, inject } from 'tsyringe';
import { IOrderRepository } from '@/application/ports/order-repository.port';
import { Order } from '@/domain/order';

export interface CreateOrderInput {
  customerId: string;
  total: number;
}

@injectable()
export class CreateOrderUseCase {
  constructor(
    @inject('IOrderRepository') private readonly orderRepository: IOrderRepository
  ) {}

  async execute(input: CreateOrderInput): Promise<Order> {
    const order: Order = {
      id: crypto.randomUUID(),
      customerId: input.customerId,
      total: input.total,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    await this.orderRepository.save(order);
    return order;
  }
}