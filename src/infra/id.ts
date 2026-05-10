import crypto from "crypto";

export function createExecutionId() {
  return crypto.randomUUID();
}
