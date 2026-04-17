import "reflect-metadata";
import { container } from "tsyringe";
import { DynamoDBOrderRepository } from "@/infrastructure/repositories/dynamodb-order.repository";
import { SNSEventBus } from "@/infrastructure/events/sns-event-bus";
import { SNSClient } from "@aws-sdk/client-sns";
import { DDB_DOCUMENT_CLIENT, EVENT_TOPIC_MAP, OrderTokens, SNS_CLIENT } from "./constants";
import {
  EnvEventTopicMap,
  EventTopicMap,
} from "@/infrastructure/events/event-topic-map";
import { docClient, snsClient } from "./aws-clients";

// We export a function that returns the container (lazy init)
let initialized = false;

function initializeContainer() {
  if (initialized) return;

  
  // DynamoDB
  container.registerInstance(DDB_DOCUMENT_CLIENT, docClient);
  container.registerSingleton(OrderTokens.ORDER_REPOSITORY, DynamoDBOrderRepository);
  // SNS
  container.registerInstance(SNS_CLIENT, snsClient);
  container.registerSingleton<EventTopicMap>(EVENT_TOPIC_MAP, EnvEventTopicMap);
  container.registerSingleton(OrderTokens.ORDER_EVENT_BUS, SNSEventBus);
  initialized = true;
}

export function getContainer() {
  initializeContainer();
  return container;
}
