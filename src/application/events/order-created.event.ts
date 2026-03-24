import { Order } from "@/domain/order";
import { DomainEvent } from "@/application/ports/event-bus.port";
import { OrderCreatedEventType } from "@/shared/constants";

export class OrderCreatedEvent implements DomainEvent<{
  order: Order;
}> {
  id: string;
  type = OrderCreatedEventType;
  occurredAt: string;
  payload: { order: Order };

  constructor(order: Order) {
    this.id = crypto.randomUUID();
    this.occurredAt = new Date().toISOString();
    this.payload = { order };
  }
}