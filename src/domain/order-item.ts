export type CreateOrderItemInput = {  
  productId: string;
  quantity: number;
  price: number;
};


class OrderItem {
  constructor(
    public readonly id: string,
    public readonly orderId: string,
    public readonly productId: string,
    public readonly quantity: number,
    public readonly price: number,
  ) {}

  static create(orderId:string, productId: string, quantity: number, price: number): OrderItem {
    return new OrderItem(
      crypto.randomUUID(),
      orderId,
      productId,
      quantity,
      price,
    );
  }
  toJSON() {
    return {
      id: this.id,
      orderId: this.orderId,
      productId: this.productId,
      quantity: this.quantity,
      price: this.price,
    };
  }
}

export { OrderItem };