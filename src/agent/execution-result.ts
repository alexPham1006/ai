export type ExecutionResult = {
  success: boolean;
  stdout?: string;
  stderr?: string;
  durationMs: number;
};
