import { describe, it, expect, beforeEach } from 'vitest';
import { mockClient } from 'aws-sdk-client-mock';
import { DynamoDBDocumentClient, PutCommand } from '@aws-sdk/lib-dynamodb';
import { DynamoDBOrderRepository } from '@/infrastructure/repositories/dynamodb-order.repository';
import { OrderStatus } from '@/domain/order';

const ddbMock = mockClient(DynamoDBDocumentClient);

describe('DynamoDBOrderRepository', () => {
  beforeEach(() => {
    ddbMock.reset();
    process.env.TABLE_NAME = 'test-table';
  });

  it('should save order to DynamoDB', async () => {
    ddbMock.on(PutCommand).resolves({});

    const repo = new DynamoDBOrderRepository();

    const order = {
      id: '1',
      customerId: 'c1',
      total: 100,
      status: 'pending' as OrderStatus,
      createdAt: '2026-01-01',
    };

    await repo.save(order);

    expect(ddbMock.calls()).toHaveLength(1);
  });
});