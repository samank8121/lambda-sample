import { OrderCreatedIntegrationEvent } from "@/application/events/order-created.event";
import { OrderCreatedEventType } from "@/shared/constants";
import { SQSEvent, SQSHandler } from "aws-lambda";

export const handler: SQSHandler = async (event: SQSEvent) => {
  for (const record of event.Records) {
    try {
      const sns = JSON.parse(record.body);
      const message = JSON.parse(sns.Message) as OrderCreatedIntegrationEvent;

      if (message.type === OrderCreatedEventType) {
        const { order } = message.payload;

        // process
        console.log("Processing order:", order.id);
      }
    } catch (err) {
      console.error("Invalid message", record.body);
    }
  }
};
