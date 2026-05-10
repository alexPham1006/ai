import { AgentState } from "../agent/state";

//ADD MEMORY SUMMARIZATION
export function summarizeMemory(state: AgentState): string {
  const totalSteps = state.steps.length;

  const failures = state.steps.filter((step) => step.error).length;

  return `
    Execution Summary

    Total Steps:
    ${totalSteps}

    Failures:
    ${failures}
    `;
}
