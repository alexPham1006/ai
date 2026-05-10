import { AgentState } from "./state";

export function reflectOnFailures(state: AgentState): string {
  const totalRetries = state.steps.reduce(
    (sum, step) => sum + (step.retryCount ?? 0),
    0,
  );

  if (totalRetries > 2) {
    return `
      Repeated failures detected.
      Execution strategy appears unstable.
      Consider changing tools or input.
      `;
  }

  return `
    Execution looks stable.
    `;
}
