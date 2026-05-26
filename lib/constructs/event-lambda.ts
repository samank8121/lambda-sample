import * as cdk from "aws-cdk-lib";
import { Construct } from "constructs";
import { NodejsFunction, NodejsFunctionProps } from "aws-cdk-lib/aws-lambda-nodejs";
import { Runtime, Architecture } from "aws-cdk-lib/aws-lambda";
import { SqsEventSource } from "aws-cdk-lib/aws-lambda-event-sources";
import { Queue } from "aws-cdk-lib/aws-sqs";
import { AppContext } from "../my-app-stack"; // adjust path if needed

export interface EventLambdaProps extends Omit<
  NodejsFunctionProps,
  "entry" | "handler" | "runtime"
> {
  entry: string;
  queue: Queue;
  ctx: AppContext;
  extraEnv?: Record<string, string>;
}

export class EventLambda extends NodejsFunction {
  constructor(scope: Construct, id: string, props: EventLambdaProps) {
    const { entry, queue, ctx, extraEnv = {}, ...rest } = props;

    super(scope, id, {
      ...rest,
      entry,
      handler: "handler",
      runtime: Runtime.NODEJS_22_X,
      architecture: Architecture.X86_64,
      bundling: { minify: true, sourceMap: true, forceDockerBundling: false, },
      environment: {
        ...(ctx.stage === "dev" && { AWS_ENDPOINT_URL: "http://localhost.localstack.cloud:4566" }),
        ...extraEnv,
      },
      memorySize: ctx.config.memorySize,
      timeout: cdk.Duration.seconds(ctx.config.timeoutSec),
    });

    // connect SQS → Lambda
    this.addEventSource(new SqsEventSource(queue));

    // permissions
    queue.grantConsumeMessages(this);
  }
}