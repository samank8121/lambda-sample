import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { DynamoDBClient, CreateTableCommand } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import { DynamoDBOrderRepository } from '@/infrastructure/repositories/dynamodb-order.repository';
import { OrderStatus } from '@/domain/order';

let repo: DynamoDBOrderRepository;

beforeAll(async () => {
  process.env.TABLE_NAME = 'OrdersTest';

  const client = new DynamoDBClient({
    region: 'us-east-1',
    endpoint: 'http://localhost:4566', // LocalStack
    credentials: {
      accessKeyId: 'test',
      secretAccessKey: 'test',
    },
  });

  const docClient = DynamoDBDocumentClient.from(client);

  // Create table if it doesn't exist
  await docClient.send(
    new CreateTableCommand({
      TableName: process.env.TABLE_NAME!,
      AttributeDefinitions: [{ AttributeName: 'id', AttributeType: 'S' }],
      KeySchema: [{ AttributeName: 'id', KeyType: 'HASH' }],
      BillingMode: 'PAY_PER_REQUEST',
    })
  );

  repo = new DynamoDBOrderRepository(docClient);
});

describe('DynamoDBOrderRepository Integration', () => {
  it('saves and retrieves orders', async () => {
    const order = {
      id: '1',
      customerId: 'c1',
      total: 100,
      status: 'pending' as OrderStatus,
      createdAt: new Date().toISOString(),
    };

    await repo.save(order);

    const orders = await repo.getAll();

    expect(orders).toHaveLength(1);
    expect(orders[0].customerId).toBe('c1');
    expect(orders[0].total).toBe(100);
  });
});

afterAll(async () => {
  // Optionally delete the table or stop LocalStack
});