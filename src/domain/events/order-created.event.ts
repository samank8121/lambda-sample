import { DomainEvent } from "@/domain/events/domain-event";
import { Order } from "@/domain/order";

export type OrderCreatedEvent = DomainEvent<{
  order: Order;
}>;