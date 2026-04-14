import { OrderItem } from "@/domain/order-item";
import { Mapper } from "./base.mapper";
import { OrderItemDTO } from "@/application/dto/order-item.dto";

type OrderItemPersistence = {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  price: number;
};

class OrderItemMapper
  implements Mapper<OrderItem, OrderItemPersistence, OrderItemDTO>
{  
  toPersistence(domain: OrderItem): OrderItemPersistence {
    return {
      id: domain.id,
      orderId: domain.orderId,
      productId: domain.productId,
      quantity: domain.quantity,
      price: domain.price,
    };
  }

  toDTO(domain: OrderItem): OrderItemDTO {
    return {
      productId: domain.productId,
      quantity: domain.quantity,
      price: domain.price,
    };
  }
}

export default OrderItemMapper;