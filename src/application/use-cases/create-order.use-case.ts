import { injectable, inject } from 'tsyringe';
import { IOrderRepository } from '@/application/ports/order-repository.port';
import { Order } from '@/domain/order';
import { EventBus } from '@/application/ports/event-bus.port';
import { OrderCreatedIntegrationEvent } from '@/application/events/order-created.event';
import { OrderTokens } from '@/shared/constants';
import { OrderItemDTO } from '@/application/dto/order-item.dto';

export interface CreateOrderInput {
  customerId: string;
  items: OrderItemDTO[];
}

@injectable()
export class CreateOrderUseCase {
  constructor(
    @inject(OrderTokens.ORDER_REPOSITORY) private readonly orderRepository: IOrderRepository,
    @inject(OrderTokens.ORDER_EVENT_BUS) private readonly orderEventBus: EventBus
  ) {}

  async execute(input: CreateOrderInput): Promise<Order> {
    const order = Order.create(input.customerId, input.items);
    await this.orderRepository.save(order);

    await this.orderEventBus.publish(new OrderCreatedIntegrationEvent(order));
    return order;
  }
}