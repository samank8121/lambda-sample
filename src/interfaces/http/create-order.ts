//import { APIGatewayProxyHandlerV2 } from "aws-lambda";
import { APIGatewayProxyHandler } from "aws-lambda";
import { getContainer } from "@/shared/container";
import {
  CreateOrderUseCase,
} from "@/application/use-cases/create-order.use-case";
import { z } from "zod";
import CreateOrderSchema from "@/lib/schema/zod/create-order";

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const container = getContainer();
    const useCase = container.resolve(CreateOrderUseCase);
    const body = JSON.parse(event.body ?? "{}");
    const input = CreateOrderSchema.parse(body); 
    
    const order = await useCase.execute(input);

    return {
      statusCode: 201,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(order),
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        statusCode: 400,
        body: JSON.stringify({ errors: error.flatten() }),
      };
    }
    throw error;
  }
};