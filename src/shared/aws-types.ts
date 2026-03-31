const AttributeType = {
  STRING: "S" as const,
  NUMBER: "N" as const,
  BINARY: "B" as const,
} as const;

const KeyType = {
  HASH: "HASH" as const,
  RANGE: "RANGE" as const,
} as const;

const BillingMode = {
  PAY_PER_REQUEST: "PAY_PER_REQUEST" as const,
  PROVISIONED: "PROVISIONED" as const,
} as const;
const SqsProtocol = "sqs" as const;

