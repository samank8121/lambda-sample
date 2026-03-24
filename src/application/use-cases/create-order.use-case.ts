import { injectable, inject } from 'tsyringe';
import { IOrderRepository } from '@/application/ports/order-repository.port';
import { Order } from '@/domain/order';
import { EventBus } from '@/application/ports/event-bus.port';
import { OrderCreatedEvent } from '@/application/events/order-created.event';
import { OrderTokens } from '@/shared/constants';

export interface CreateOrderInput {
  customerId: string;
  total: number;
}

@injectable()
export class CreateOrderUseCase {
  constructor(
    @inject(OrderTokens.ORDER_REPOSITORY) private readonly orderRepository: IOrderRepository,
    @inject(OrderTokens.ORDER_EVENT_BUS) private readonly orderEventBus: EventBus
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

    await this.orderEventBus.publish(new OrderCreatedEvent(order));

    return order;
  }
}