import { AgentStep } from "./state";

export type Observation = {
  success: boolean;
  shouldReplan: boolean;
  reason: string;
};

export function analyzeStep(step: AgentStep): Observation {
  if (step.error) {
    return {
      success: false,
      shouldReplan: true,
      reason: "Execution failed",
    };
  }

  if (step.toolOutput?.includes("failed")) {
    return {
      success: false,
      shouldReplan: true,
      reason: "Tool output indicates failure",
    };
  }

  return {
    success: true,
    shouldReplan: false,
    reason: "Execution successful",
  };
}
