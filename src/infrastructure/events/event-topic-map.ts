import { DomainEvent } from "@/application/ports/event-bus.port";
import { OrderCreatedEventType } from "@/shared/constants";

export interface EventTopicMap {
  getTopicArn(event: DomainEvent): string;
}

export class EnvEventTopicMap implements EventTopicMap {
  private map: Record<string, string>;

  constructor() {
    this.map = {
      [OrderCreatedEventType]: process.env.ORDER_CREATED_TOPIC_ARN!,
      // add more events here
    };
  }

  getTopicArn(event: DomainEvent): string {
    const topic = this.map[event.type];
    if (!topic) throw new Error(`No topic ARN for event type: ${event.type}`);
    return topic;
  }
}