import { APIGatewayProxyHandlerV2 } from 'aws-lambda';
import { getContainer } from '@/shared/container';
import { GetOrdersUseCase } from '@/application/use-cases/get-orders.use-case';

export const handler: APIGatewayProxyHandlerV2 = async () => {
  const container = getContainer();
  const useCase = container.resolve(GetOrdersUseCase);
  const orders = await useCase.execute();

  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(orders),
  };
};