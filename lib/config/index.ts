export type StageType = "dev" | "staging" | "prod";
export const ConfigPerStage: Record<
  StageType,
  { memorySize: number; timeoutSec: number }
> = {
  dev: { memorySize: 256, timeoutSec: 30 },
  staging: { memorySize: 384, timeoutSec: 45 },
  prod: { memorySize: 512, timeoutSec: 60 },
};