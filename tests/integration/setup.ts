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

import { snsClient, sqsClient, dynamoClient } from "@/shared/aws-clients";
import {
  InventoryQueueId,
  OrderCreatedTopicId,
} from "@/shared/constants";

const waiterConfig = {
  client: dynamoClient,
  maxWaitTime: 5,
  minDelay: 0.5,
  maxDelay: 1,
};

export async function setupInfra() {
  // -------------------------
  // 🧹 CLEANUP (important)
  // -------------------------

  // Delete DynamoDB table if exists
  try {
    await dynamoClient.send(
      new DeleteTableCommand({ TableName: process.env.TABLE_NAME }),
    );
    await waitUntilTableNotExists(waiterConfig, {
      TableName: process.env.TABLE_NAME,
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

  // Delete SNS topic if exists (we need ARN → so recreate blindly later)
  // NOTE: SNS doesn’t allow lookup by name easily → safe to ignore cleanup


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
      TableName: process.env.TABLE_NAME!,
      BillingMode: BillingMode.PAY_PER_REQUEST,
      AttributeDefinitions: [{ AttributeName: "id", AttributeType: AttributeType.STRING }],
      KeySchema: [{ AttributeName: "id", KeyType: KeyType.HASH }],
    }),
  );

  await waitUntilTableExists(waiterConfig, {
    TableName: process.env.TABLE_NAME!,
  });

  return {
    dynamoClient,
    topicArn: topic.TopicArn!,
    queueUrl,
  };
}
