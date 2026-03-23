import * as cdk from "aws-cdk-lib";
import { Construct } from "constructs";
import { Table, AttributeType, BillingMode } from "aws-cdk-lib/aws-dynamodb";
import {
  HttpApi,
  HttpMethod,
  CorsHttpMethod,
} from "aws-cdk-lib/aws-apigatewayv2";
import { HttpLambdaIntegration } from "aws-cdk-lib/aws-apigatewayv2-integrations";
import { ApiLambda, ApiLambdaProps } from "./constructs/api-lambda";
import { ConfigPerStage, StageType } from "./config";

export interface AppContext {
  stage: StageType;
  config: typeof ConfigPerStage[StageType];
}
class AppFactory {
  constructor(
    private scope: Construct,
    private ctx: AppContext
  ) {}

  lambda(id: string, props: Omit<ApiLambdaProps, "ctx">) {
    return new ApiLambda(this.scope, id, {
      ...props,
      ctx: this.ctx,
    });
  }
}

export class MyAppStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: cdk.StackProps & { stage: string }) {
    super(scope, id, props);
    const tableNameSuffix = props.stage === 'prod' ? '' : `-${props.stage}`;
    const ordersTable = new Table(this, "OrdersTable", {
      tableName: `Orders${tableNameSuffix}`,
      partitionKey: { name: "id", type: AttributeType.STRING },
      billingMode: BillingMode.PAY_PER_REQUEST,
    });
    const appContext: AppContext = {
      stage: props.stage as StageType,
      config: ConfigPerStage[props.stage as StageType],
    };
    const factory = new AppFactory(this, appContext);
    const getOrdersLambda = factory.lambda("GetOrders", {
      entry: "src/interfaces/http/get-orders.ts",
      table: ordersTable,
    });

    const createOrderLambda = factory.lambda("CreateOrder", {
      entry: "src/interfaces/http/create-order.ts",
      table: ordersTable,
    });

    const api = new HttpApi(this, "OrdersApi", {
      corsPreflight: {
        allowOrigins: ["*"],
        allowMethods: [CorsHttpMethod.ANY],
      },
    });

    api.addRoutes({
      path: "/orders",
      methods: [HttpMethod.GET],
      integration: new HttpLambdaIntegration("GetOrdersInt", getOrdersLambda),
    });

    api.addRoutes({
      path: "/orders",
      methods: [HttpMethod.POST],
      integration: new HttpLambdaIntegration(
        "CreateOrderInt",
        createOrderLambda,
      ),
    });

    new cdk.CfnOutput(this, "ApiUrl", { value: api.url! });
  }
}
