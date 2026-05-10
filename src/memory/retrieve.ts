//ADD MEMORY RETRIEVAL
import { AgentState } from "../agent/state";

export function retrieveRelevantSteps(state: AgentState, query: string) {
  return state.steps.filter((step) =>
    step.selectedTool?.includes("calculator"),
  );
}
