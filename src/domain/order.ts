import { OrderItem, CreateOrderItemInput } from "./order-item";

export type OrderStatus = "pending" | "shipped";

export class Order {
  constructor(
    public readonly id: string,
    public readonly customerId: string,
    public readonly items: OrderItem[],
    public readonly total: number,
    public readonly status: OrderStatus,
    public readonly createdAt: string,
  ) {}

  static create(
    customerId: string,
    items: CreateOrderItemInput[],
  ): Order {
    const total = items.reduce(
      (sum, item) => sum + item.quantity * item.price,
      0,
    );
    const orderId = crypto.randomUUID();
    const orderItems = items.map((item) =>
      OrderItem.create(orderId, item.productId, item.quantity, item.price),
    );

    return new Order(
      orderId,
      customerId,
      orderItems,
      total,
      "pending",
      new Date().toISOString(),
    );
  }
}
