import "reflect-metadata";
import { container } from "tsyringe";
import { DynamoDBOrderRepository } from "@/infrastructure/repositories/dynamodb-order.repository";
import { SNSEventBus } from "@/infrastructure/events/sns-event-bus";
import { SNSClient } from "@aws-sdk/client-sns";
import { EVENT_TOPIC_MAP, OrderTokens } from "./constants";
import { EnvEventTopicMap, EventTopicMap } from "@/infrastructure/events/event-topic-map";
// We export a function that returns the container (lazy init)
let initialized = false;

function initializeContainer() {
  if (initialized) return;

  container.registerSingleton(SNSClient, SNSClient);

  container.registerSingleton(
    OrderTokens.ORDER_REPOSITORY,
    DynamoDBOrderRepository,
  );
  container.registerSingleton<EventTopicMap>(EVENT_TOPIC_MAP, EnvEventTopicMap);
  container.registerSingleton(SNSEventBus, SNSEventBus);

  initialized = true;
}

export function getContainer() {
  initializeContainer();
  return container;
}
