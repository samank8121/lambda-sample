import { DomainEvent } from "@/domain/events/domain-event";
import { Order } from "@/domain/order";
import { OrderCreatedEventType } from "@/shared/constants";

export class OrderCreatedIntegrationEvent implements DomainEvent<{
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