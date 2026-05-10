import { AgentState } from "./state";

import { Tool } from "./tools";

import { selectTool } from "./planner";

import { logStep } from "../infra/logger";
import { shouldRetry } from "./retry";
import { sleep } from "../infra/sleep";
import { getRecentContext } from "../memory/memory";
import { reflectOnFailures } from "./reflection";

export async function runAgentLoop(state: AgentState, tools: Tool[]) {
  while (state.status !== "DONE" && state.status !== "FAILED") {
    state.status = "PLANNING";

    logStep("PLANNING", state);

    const tool = selectTool(state.userQuery, tools);

    if (!tool) {
      state.status = "FAILED";

      state.steps.push({
        thought: "No suitable tool found",
        error: "Tool selection failed",
      });

      break;
    }

    state.status = "EXECUTING";

    const input = state.userQuery.replace("calculate", "");

    let currentStep = state.steps[state.steps.length - 1];

    const isRetrying =
      currentStep &&
      currentStep.error &&
      shouldRetry(currentStep.retryCount ?? 0);

    if (!isRetrying) {
      currentStep = {
        thought: "Selected calculator tool",
        selectedTool: tool.name,
        toolInput: input,
        retryCount: 0,
      };

      state.steps.push(currentStep);
    }

    logStep("EXECUTING", state);

    try {
      const memoryContext = getRecentContext(state);

      logStep("MEMORY_CONTEXT", {
        memoryContext,
      });

      const result = await tool.execute(input);

      state.status = "OBSERVING";

      state.steps[state.steps.length - 1].toolOutput = result;

      logStep("OBSERVING", state);

      state.status = "DONE";
    } catch (error) {
      const currentStep = state.steps[state.steps.length - 1];

      currentStep.error = String(error);

      currentStep.retryCount = (currentStep.retryCount ?? 0) + 1;

      logStep("EXECUTION_FAILED", {
        retryCount: currentStep.retryCount,
        error,
      });

      if (shouldRetry(currentStep.retryCount)) {
        state.status = "PLANNING";

        logStep("RETRYING_EXECUTION", state);

        await sleep(1000);
        continue;
      }

      state.status = "FAILED";

      logStep("FAILED", state);
    }
  }

  const reflection = reflectOnFailures(state);

  logStep("REFLECTION", {
    reflection,
  });

  return state;
}
