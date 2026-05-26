import { CreateTopicCommand, SubscribeCommand } from "@aws-sdk/client-sns";

import {
  CreateQueueCommand,
  DeleteQueueCommand,
  GetQueueAttributesCommand,
} from "@aws-sdk/client-sqs";

import {
  CreateTableCommand,
  DeleteTableCommand,
  waitUntilTableExists,
  waitUntilTableNotExists,
} from "@aws-sdk/client-dynamodb";

import { createAwsClients } from "@/shared/aws-clients";
import { AttributeType, BillingMode, KeyType, SqsProtocol } from "@/shared/aws-types";
import {
  InventoryQueueId,
  OrderCreatedTopicId,
} from "@/shared/constants";
import { getStaticConfig } from "@/shared/config";



export async function setupInfra() {
  const config = getStaticConfig();
  const { dynamoClient, snsClient, sqsClient } = createAwsClients(config.aws);

const waiterConfig = {
  client: dynamoClient,
  maxWaitTime: 5,
  minDelay: 0.5,
  maxDelay: 1,
};
  // -------------------------
  // 🧹 CLEANUP (important)
  // -------------------------

  // Delete DynamoDB table if exists
  try {
    await dynamoClient.send(
      new DeleteTableCommand({ TableName: config.ordersTable }),
    );
    await waitUntilTableNotExists(waiterConfig, {
      TableName: config.ordersTable,
    });
  } catch (err: any) {
    if (err.name !== "ResourceNotFoundException") throw err;
  }

  // Delete SQS queue if exists
  let queueUrl: string | undefined;
  try {
    const existingQueue = await sqsClient.send(
      new CreateQueueCommand({ QueueName: InventoryQueueId }),
    );
    queueUrl = existingQueue.QueueUrl!;
    await sqsClient.send(new DeleteQueueCommand({ QueueUrl: queueUrl }));
  } catch {}


  const topic = await snsClient.send(
    new CreateTopicCommand({ Name: OrderCreatedTopicId }),
  );

  const queue = await sqsClient.send(
    new CreateQueueCommand({ QueueName: InventoryQueueId }),
  );

  queueUrl = queue.QueueUrl!;

  const attrs = await sqsClient.send(
    new GetQueueAttributesCommand({
      QueueUrl: queueUrl,
      AttributeNames: ["QueueArn"],
    }),
  );

  const queueArn = attrs.Attributes!.QueueArn!;
  
  await snsClient.send(
    new SubscribeCommand({
      TopicArn: topic.TopicArn!,
      Protocol: SqsProtocol,
      Endpoint: queueArn,
    }),
  );

  
  await dynamoClient.send(
    new CreateTableCommand({
      TableName: config.ordersTable!,
      BillingMode: BillingMode.PAY_PER_REQUEST,
      AttributeDefinitions: [{ AttributeName: "id", AttributeType: AttributeType.STRING }],
      KeySchema: [{ AttributeName: "id", KeyType: KeyType.HASH }],
    }),
  );

  await waitUntilTableExists(waiterConfig, {
    TableName: config.ordersTable!,
  });

  return {
    dynamoClient,
    topicArn: topic.TopicArn!,
    queueUrl,
  };
}
