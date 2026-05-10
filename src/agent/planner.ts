import { Tool } from "./tool";
import { AgentState } from "./state";

export type PlannedAction = {
  toolName: string;
  input: string;
};

export function createPlan(query: string, state: AgentState): PlannedAction[] {
  const normalizedQuery = query.toLowerCase();
  const actions: PlannedAction[] = [];

  const recentFailures = state.steps.filter((step) => step.error);

  if (recentFailures.length > 2) {
    return [
      {
        toolName: "text_analysis",
        input: "fallback analysis mode",
      },
    ];
  }

  if (normalizedQuery.includes("calculate")) {
    const calculateMatch = query.match(/calculate(.*?)(summarize|analyze|$)/i);
    const calculateInput = calculateMatch?.[1]?.trim() ?? "";
    actions.push({
      toolName: "calculator",
      input: calculateInput,
    });
  }

  if (normalizedQuery.includes("analyze")) {
    actions.push({
      toolName: "text_analysis",
      input: query,
    });
  }

  if (normalizedQuery.includes("summarize")) {
    actions.push({
      toolName: "result_summary",
      input: "__FROM_PREVIOUS__",
    });
  }

  return actions;
}
