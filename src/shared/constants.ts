export const OrderCreatedEventType = 'OrderCreated';
export const OrderCreatedTopicId = 'OrderCreatedTopic';
export const OrdersTableId = 'OrdersTable';
export const TestOrdersTableId = 'TestOrdersTable';
export const InventoryQueueId = 'InventoryQueue';
export const OrderTokens = {
  ORDER_REPOSITORY: Symbol('IOrderRepository'),
  ORDER_EVENT_BUS: Symbol('OrderEventBus'),
  ORDER_CREATED_TOPIC_ARN: Symbol('ORDER_CREATED_TOPIC_ARN'),
};
export const EVENT_TOPIC_MAP = Symbol('EventTopicMap');
export const DDB_DOCUMENT_CLIENT = Symbol("DynamoDBDocumentClient");
export const SNS_CLIENT = Symbol("SNS_CLIENT");
export const ORDER_CONFIG = Symbol("ORDER_CONFIG");
