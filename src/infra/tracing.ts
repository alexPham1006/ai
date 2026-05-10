import { AgentState } from "../agent/state";

export function traceExecution(state: AgentState) {
  return state.steps
    .map((step, index) => {
      return `
        ${index + 1}.
        ${step.selectedTool}

        Input:
        ${step.toolInput}

        Output:
        ${step.toolOutput}
        `;
    })
    .join("\n");
}
