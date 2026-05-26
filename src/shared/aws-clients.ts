import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
import { SNSClient } from "@aws-sdk/client-sns";
import { SQSClient } from "@aws-sdk/client-sqs";
import { AWSConfig } from "./config";

export function createAwsClients(config: AWSConfig) {
  
  const dynamoClient = new DynamoDBClient(config);
  const docClient = DynamoDBDocumentClient.from(dynamoClient);
  const snsClient = new SNSClient(config);
  const sqsClient = new SQSClient(config);

  return { dynamoClient, docClient, snsClient, sqsClient };
}