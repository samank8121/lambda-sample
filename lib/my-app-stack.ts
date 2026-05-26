import * as cdk from "aws-cdk-lib";
import { Construct } from "constructs";
import { AttributeType, Billing, TableV2 } from "aws-cdk-lib/aws-dynamodb";
// import {
//   HttpApi,
//   HttpMethod,
//   CorsHttpMethod,
// } from "aws-cdk-lib/aws-apigatewayv2";
// import { HttpLambdaIntegration } from "aws-cdk-lib/aws-apigatewayv2-integrations";
import * as apigateway from "aws-cdk-lib/aws-apigateway";
import { ApiLambda, ApiLambdaProps } from "./constructs/api-lambda";
import { ConfigPerStage } from "./config";
import * as sns from "aws-cdk-lib/aws-sns";
import * as sqs from "aws-cdk-lib/aws-sqs";
import * as subs from "aws-cdk-lib/aws-sns-subscriptions";
import { EventLambda, EventLambdaProps } from "./constructs/event-lambda";
import {
  InventoryQueueId,
  OrderCreatedTopicId,
  OrdersTableId,
} from "@/shared/constants";
import { StageType } from "@/shared/config";

export interface AppContext {
  stage: StageType;
  config: (typeof ConfigPerStage)[StageType];
}
class AppFactory {
  constructor(
    private scope: Construct,
    private ctx: AppContext,
  ) {}

  apiLambda(id: string, props: Omit<ApiLambdaProps, "ctx">) {
    return new ApiLambda(this.scope, id, {
      ...props,
      ctx: this.ctx,
    });
  }
  eventLambda(id: string, props: Omit<EventLambdaProps, "ctx">) {
    return new EventLambda(this.scope, id, {
      ...props,
      ctx: this.ctx,
    });
  }
}

export class MyAppStack extends cdk.Stack {
  constructor(
    scope: Construct,
    id: string,
    props: cdk.StackProps & { stage: string },
  ) {
    super(scope, id, props);

    const suffix = props.stage === "prod" ? "" : `-${props.stage}`;

    // -------------------------
    // DynamoDB
    // -------------------------
    const ordersTable = new TableV2(this, OrdersTableId, {
      tableName: `${OrdersTableId}${suffix}`,
      partitionKey: { name: "id", type: AttributeType.STRING },
      billing: Billing.onDemand(),
    });

    // -------------------------
    // Context
    // -------------------------
    const appContext: AppContext = {
      stage: props.stage as StageType,
      config: ConfigPerStage[props.stage as StageType],
    };

    const factory = new AppFactory(this, appContext);

    // -------------------------
    // Event Infra (SNS + SQS)
    // -------------------------
    const topic = new sns.Topic(this, OrderCreatedTopicId, {
      topicName: `${OrderCreatedTopicId}${suffix}`,
    });

    const inventoryQueue = new sqs.Queue(this, InventoryQueueId, {
      queueName: `${InventoryQueueId}${suffix}`,
    });

    // const analyticsQueue = new sqs.Queue(this, "AnalyticsQueue", {
    //   queueName: `analytics${suffix}`,
    // });

    topic.addSubscription(new subs.SqsSubscription(inventoryQueue));
    //topic.addSubscription(new subs.SqsSubscription(analyticsQueue));

    // -------------------------
    // Event Lambdas
    // -------------------------
    const inventoryLambda = factory.eventLambda("InventoryHandler", {
      entry: "src/interfaces/events/inventory/handler.ts",
      queue: inventoryQueue,
      extraEnv: {
        INVENTORY_QUEUE_URL: inventoryQueue.queueUrl,
      },
    });

    // const analyticsLambda = factory.eventLambda("AnalyticsHandler", {
    //   entry: "src/interfaces/events/analytics/handler.ts",
    //   queue: analyticsQueue,
    // });
    ordersTable.grantReadData(inventoryLambda);
    // -------------------------
    // API Lambdas
    // -------------------------
    const getOrdersLambda = factory.apiLambda("GetOrders", {
      entry: "src/interfaces/http/get-orders.ts",
      table: ordersTable,
      extraEnv: {
        ORDERS_TABLE: ordersTable.tableName,
      },
    });

    const createOrderLambda = factory.apiLambda("CreateOrder", {
      entry: "src/interfaces/http/create-order.ts",
      table: ordersTable,
      extraEnv: {
        ORDER_CREATED_TOPIC_ARN: topic.topicArn,
        ORDERS_TABLE: ordersTable.tableName,
      },
    });

    // allow publish
    topic.grantPublish(createOrderLambda);

    // -------------------------
    // API Gateway
    // -------------------------
    // const api = new HttpApi(this, "OrdersApi", {
    //   corsPreflight: {
    //     allowOrigins: ["*"],
    //     allowMethods: [CorsHttpMethod.ANY],
    //   },
    // });
    // api.addRoutes({
    //   path: "/orders",
    //   methods: [HttpMethod.GET],
    //   integration: new HttpLambdaIntegration("GetOrdersInt", getOrdersLambda),
    // });

    // api.addRoutes({
    //   path: "/orders",
    //   methods: [HttpMethod.POST],
    //   integration: new HttpLambdaIntegration(
    //     "CreateOrderInt",
    //     createOrderLambda,
    //   ),
    // });
    const api = new apigateway.RestApi(this, "OrdersApi", {
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
      },
    });

    api.root
      .resourceForPath("orders")
      .addMethod("GET", new apigateway.LambdaIntegration(getOrdersLambda));
    api.root
      .resourceForPath("orders")
      .addMethod("POST", new apigateway.LambdaIntegration(createOrderLambda));

    //new cdk.CfnOutput(this, "ApiUrl", { value: api.url! });
    new cdk.CfnOutput(this, "ApiUrl", {
      value: api.url,
    });
  }
}
