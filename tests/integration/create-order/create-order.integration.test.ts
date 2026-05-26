import { setupInfra } from "../setup";
import { createAwsClients } from "@/shared/aws-clients";
import { ReceiveMessageCommand } from "@aws-sdk/client-sqs";
import { ScanCommand } from "@aws-sdk/client-dynamodb";
import { handler as createOrder } from "@/interfaces/http/create-order";
import { beforeAll, describe, expect, it } from "vitest";
import { TestOrdersTableId } from "@/shared/constants";
import { getContainer } from "@/shared/container";
import { getStaticConfig } from "@/shared/config";

describe("Create Order Flow", () => {
  let inventoryQueueUrl: string;
  
  beforeAll(async () => { 
    process.env.AWS_ENDPOINT_URL = "http://localhost:4566";
    process.env.ORDERS_TABLE = TestOrdersTableId;
    const infra = await setupInfra();
    process.env.ORDER_CREATED_TOPIC_ARN = infra.topicArn;
    inventoryQueueUrl = infra.queueUrl;
    getContainer();
  });

  it("create order with valid input", async () => {
   const config = getStaticConfig();
    const { dynamoClient, sqsClient } = createAwsClients(config.aws);
    // Call API
    await createOrder({
      body: JSON.stringify({ customerId: "saman",  items: [{ productId: "prod-11", quantity: 1, price: 24 }] }),
    } as any, {} as any, {} as any);

    // Check DynamoDB
    const db = await dynamoClient.send(
      new ScanCommand({ TableName: TestOrdersTableId })
    );

    expect(db.Items?.length).toBe(1);
    // Check SQS (SNS → SQS worked)
    const messages = await sqsClient.send(
      new ReceiveMessageCommand({
        QueueUrl: inventoryQueueUrl,
        WaitTimeSeconds: 2,
      })
    );

    expect(messages.Messages?.length).toBeGreaterThan(0);
  });
});