import { Construct } from "constructs";
import {
  NodejsFunction,
  NodejsFunctionProps,
} from "aws-cdk-lib/aws-lambda-nodejs";
import { ITable } from "aws-cdk-lib/aws-dynamodb";
import { Runtime, Architecture } from "aws-cdk-lib/aws-lambda";
import { AppContext } from "../my-app-stack";
import * as cdk from 'aws-cdk-lib';

export interface ApiLambdaProps extends Omit<
  NodejsFunctionProps,
  "entry" | "handler" | "runtime"
> {
  entry: string;
  table: ITable;
  ctx: AppContext;
  extraEnv?: Record<string, string>;
}

export class ApiLambda extends NodejsFunction {
  constructor(scope: Construct, id: string, props: ApiLambdaProps) {
    const { entry, table, ctx, extraEnv = {}, ...rest } = props;
    super(scope, id, {
      ...rest,
      entry,
      handler: "handler",
      runtime: Runtime.NODEJS_22_X,
      architecture: Architecture.X86_64,
      bundling: { minify: true, sourceMap: true, forceDockerBundling: false, },
      environment: {
        //TABLE_NAME: table.tableName,
        ...(ctx.stage === "dev" && { AWS_ENDPOINT_URL: "http://localhost.localstack.cloud:4566" }),  
        ...extraEnv,
      },
       memorySize: ctx.config.memorySize,
      timeout: cdk.Duration.seconds(ctx.config.timeoutSec),
    });

    table.grantReadWriteData(this); // or grantReadData / grantWriteData depending on use-case
  }
}
