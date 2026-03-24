import { DomainEvent } from "@/application/ports/event-bus.port";
import { Order } from "@/domain/order";

export type OrderCreatedEvent = DomainEvent<{
  order: Order;
}>;