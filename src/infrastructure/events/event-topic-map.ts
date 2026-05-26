import { DomainEvent } from "@/domain/events/domain-event";
import { AppConfig } from "@/shared/config";
import { ORDER_CONFIG, OrderCreatedEventType } from "@/shared/constants";
import { inject, injectable } from "tsyringe";


export interface EventTopicMap {
  getTopicArn(event: DomainEvent): string;
}
@injectable()
export class EnvEventTopicMap implements EventTopicMap {
  private map: Record<string, string>;

  constructor(@inject(ORDER_CONFIG) private config: AppConfig) {
    this.map = {
      [OrderCreatedEventType]: this.config.orderTopicArn,
      // add more events here
    };
  }

  getTopicArn(event: DomainEvent): string {
    const topic = this.map[event.type];
    if (!topic) throw new Error(`No topic ARN for event type: ${event.type}`);
    return topic;
  }
}