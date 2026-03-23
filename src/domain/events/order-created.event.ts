export interface OrderCreatedEvent {
  orderId: string;
  items: { productId: string; quantity: number }[];
  createdAt: Date;
}