import { AgentState } from "../agent/state";

export function getRecentContext(state: AgentState): string {
  //ADD MEMORY LIMITS
  const recentSteps = state.steps.slice(-5);

  return recentSteps
    .map((step, index) => {
      return `
        Step ${index + 1}

        Thought:
        ${step.thought}

        Tool:
        ${step.selectedTool}

        Input:
        ${step.toolInput}

        Output:
        ${step.toolOutput}

        Error:
        ${step.error}
        `;
    })
    .join("\n");
}
