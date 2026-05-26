export type StageType = "dev" | "staging" | "prod";
export type StaticConfig = {
  ordersTable: string;
  stage: StageType;

  aws: {
    region: string;
    endpoint?: string;
    accessKeyId: string;
    secretAccessKey: string;
  };
};
export type AWSConfig = StaticConfig["aws"];

export type RuntimeConfig = {
  orderTopicArn: string;
};
export type AppConfig = StaticConfig & RuntimeConfig;
type MustGetEnvOptions = {
  defaultValue?: string;
};

export function mustGetEnv(name: string, options?: MustGetEnvOptions): string {
  const value = process.env[name];

  if (value === undefined || value === null || value === "") {
    if (options?.defaultValue !== undefined) {
      return options.defaultValue;
    }

    throw new Error(`[Config Error] Missing required env variable: ${name}`);
  }

  return value;
}
function optionalEnv(name: string, defaultValue?: string): string | undefined {
  const value = process.env[name];
  if (value === undefined || value === null || value === "") {
    return defaultValue;
  }
  return value;
}
export function getStaticConfig(): StaticConfig {
  return {
    ordersTable: mustGetEnv("ORDERS_TABLE"),
    stage: mustGetEnv("STAGE", { defaultValue: "dev" }) as StageType,
    aws: {
      region: mustGetEnv("AWS_REGION", { defaultValue: "us-east-1" }),
      endpoint: optionalEnv("AWS_ENDPOINT_URL"),
      accessKeyId: mustGetEnv("AWS_ACCESS_KEY_ID", { defaultValue: "test" }),
      secretAccessKey: mustGetEnv("AWS_SECRET_ACCESS_KEY", {
        defaultValue: "test",
      }),
    },
  };
}
export function getRuntimeConfig(): RuntimeConfig {
  return {
    orderTopicArn: mustGetEnv("ORDER_CREATED_TOPIC_ARN"),
  };
}
export function getOrderConfig():AppConfig {
  return {
    ...getStaticConfig(),
    ...getRuntimeConfig(),
  };
}