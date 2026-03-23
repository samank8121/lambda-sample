import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  ScanCommand,
  PutCommand,
} from "@aws-sdk/lib-dynamodb";
import { IOrderRepository } from "@/application/ports/order-repository.port";
import { Order } from "@/domain/order";

export class DynamoDBOrderRepository implements IOrderRepository {
  private readonly docClient: DynamoDBDocumentClient;

  constructor(client?: DynamoDBDocumentClient) {
    this.docClient =
      client ?? DynamoDBDocumentClient.from(new DynamoDBClient({}));
  }

  async getAll(): Promise<Order[]> {
    const { Items } = await this.docClient.send(
      new ScanCommand({ TableName: process.env.TABLE_NAME! }),
    );
    return (Items as Order[]) || [];
  }

  async save(order: Order): Promise<void> {
    await this.docClient.send(
      new PutCommand({
        TableName: process.env.TABLE_NAME!,
        Item: order,
      }),
    );
  }
}
