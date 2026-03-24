export interface EventBus {
  publish(event: DomainEvent): Promise<void>;
}

export interface DomainEvent<T = any> {
  id: string;
  type: string;
  payload: T;
  occurredAt: string;
}