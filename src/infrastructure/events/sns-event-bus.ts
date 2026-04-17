import { SNSClient, PublishCommand } from "@aws-sdk/client-sns";
import { EventBus } from "@/application/ports/event-bus.port";
import { inject, injectable } from "tsyringe";
import { EventTopicMap } from "./event-topic-map";
import { EVENT_TOPIC_MAP, SNS_CLIENT } from "@/shared/constants";
import { DomainEvent } from "@/domain/events/domain-event";

@injectable()
export class SNSEventBus implements EventBus {
  constructor(
    @inject(SNS_CLIENT) private readonly client: SNSClient,
    @inject(EVENT_TOPIC_MAP) private readonly topicMap: EventTopicMap
  ) {}

  async publish(event: DomainEvent): Promise<void> {
    const topicArn = this.topicMap.getTopicArn(event);
    await this.client.send(
      new PublishCommand({
        TopicArn: topicArn,
        Message: JSON.stringify(event),
      })
    );
  }
}