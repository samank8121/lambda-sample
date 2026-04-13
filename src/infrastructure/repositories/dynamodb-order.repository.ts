import {
  DynamoDBDocumentClient,
  ScanCommand,
  PutCommand,
} from "@aws-sdk/lib-dynamodb";
import { IOrderRepository } from "@/application/ports/order-repository.port";
import { Order } from "@/domain/order";
import { inject, injectable } from "tsyringe";
import { DDB_DOCUMENT_CLIENT } from "@/shared/constants";

@injectable()
export class DynamoDBOrderRepository implements IOrderRepository {
  constructor(@inject(DDB_DOCUMENT_CLIENT) private readonly client: DynamoDBDocumentClient) {
  }

  async getAll(): Promise<Order[]> {
    const { Items } = await this.client.send(
      new ScanCommand({ TableName: process.env.TABLE_NAME! }),
    );
    return (Items as Order[]) || [];
  }

  async save(order: Order): Promise<void> {
    const orderData = {
      ...order,
      items: order.items.map(item => JSON.stringify(item)),
    };

    await this.client.send(
      new PutCommand({
        TableName: process.env.TABLE_NAME!,
        Item: orderData,
      }),
    );
  }
}
