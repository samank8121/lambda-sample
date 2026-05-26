import { describe, it, expect, beforeEach } from 'vitest';
import { mockClient } from 'aws-sdk-client-mock';
import { DynamoDBDocumentClient, PutCommand } from '@aws-sdk/lib-dynamodb';
import { DynamoDBOrderRepository } from '@/infrastructure/repositories/dynamodb-order.repository';
import { Order, OrderStatus } from '@/domain/order';
import { createAwsClients } from '@/shared/aws-clients';
import { getConfig } from '@/shared/config';

const ddbMock = mockClient(DynamoDBDocumentClient);

describe('DynamoDBOrderRepository', () => {
  beforeEach(() => {
    ddbMock.reset();
    process.env.TABLE_NAME = 'test-table';
  });

  it('should save order to DynamoDB', async () => {
    ddbMock.on(PutCommand).resolves({});
 const config = getConfig();
   createAwsClients(config);
    const { dynamoClient } = createAwsClients(config);
    const repo = new DynamoDBOrderRepository(dynamoClient, config);

    const order = {
      customerId: 'c1',
      items: [{ productId: "prod-11", quantity: 1, price: 24 }],      
    };
    const createdOrder = await Order.create(order.customerId, order.items.map(i => ({ productId: i.productId, quantity: i.quantity, price: i.price })));
    //fix this
    await repo.save(createdOrder);

    expect(ddbMock.calls()).toHaveLength(1);
  });
});