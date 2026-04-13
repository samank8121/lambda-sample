import { setupInfra } from "../setup";
import { sqsClient, dynamoClient } from "@/shared/aws-clients";
import { ReceiveMessageCommand } from "@aws-sdk/client-sqs";
import { ScanCommand } from "@aws-sdk/client-dynamodb";
import { handler as createOrder } from "@/interfaces/http/create-order";
import { beforeAll, describe, expect, it } from "vitest";
import { TestOrdersTableId } from "@/shared/constants";
import { getContainer } from "@/shared/container";

describe("Create Order Flow", () => {
  beforeAll(async () => { 
    process.env.TABLE_NAME = TestOrdersTableId;
    const infra = await setupInfra();
    process.env.ORDER_CREATED_TOPIC_ARN = infra.topicArn;


    process.env.QUEUE_URL = infra.queueUrl;
    getContainer();
  });

  it("create order with valid input", async () => {
   
    // 1. Call API
    await createOrder({
      body: JSON.stringify({ customerId: "saman",  items: [{ productId: "prod-1", quantity: 2, price: 10 }] }),
    } as any, {} as any, {} as any);

    // 2. Check DynamoDB
    const db = await dynamoClient.send(
      new ScanCommand({ TableName: TestOrdersTableId })
    );

    expect(db.Items?.length).toBe(1);

    // 3. Check SQS (SNS → SQS worked)
    const messages = await sqsClient.send(
      new ReceiveMessageCommand({
        QueueUrl: process.env.QUEUE_URL!,
        WaitTimeSeconds: 2,
      })
    );
    expect(messages.Messages?.length).toBeGreaterThan(0);
  });
});