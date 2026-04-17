//import "source-map-support/register";
import "tsconfig-paths/register";
import * as cdk from "aws-cdk-lib";
import { MyAppStack } from "../lib/my-app-stack";

const app = new cdk.App();

const env = app.node.tryGetContext("env") || "dev";
new MyAppStack(app, "LambdaSampleStack", {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION,
  },
  stage: env,
});