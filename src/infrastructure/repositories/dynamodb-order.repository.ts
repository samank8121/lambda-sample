import {
  DynamoDBDocumentClient,
  ScanCommand,
  PutCommand,
} from "@aws-sdk/lib-dynamodb";
import { IOrderRepository } from "@/application/ports/order-repository.port";
import { Order } from "@/domain/order";
import { inject, injectable } from "tsyringe";
import { ORDER_CONFIG, DDB_DOCUMENT_CLIENT } from "@/shared/constants";
import { AppConfig } from "@/shared/config";

@injectable()
export class DynamoDBOrderRepository implements IOrderRepository {
  constructor(
    @inject(DDB_DOCUMENT_CLIENT)
    private readonly client: DynamoDBDocumentClient,
    @inject(ORDER_CONFIG) private readonly config: AppConfig
  ) {}

  async getAll(): Promise<Order[]> {
    const { Items } = await this.client.send(
      new ScanCommand({ TableName: this.config.ordersTable }),
    );
    return (Items as Order[]) || [];
  }

  async save(order: Order): Promise<void> {
    const orderData = {
      ...order,
      items: order.items.map((item) => JSON.stringify(item)),
    };

    await this.client.send(
      new PutCommand({
        TableName: this.config.ordersTable,
        Item: orderData,
      }),
    );
  }
}
