import { AgentState, AgentStep } from "./state";

import { Tool } from "./tool";

import { logStep } from "../infra/logger";
import { shouldRetry } from "./retry";
import { sleep } from "../infra/sleep";
import { getRecentContext } from "../memory/memory";
import { reflectOnFailures } from "./reflection";
import { createPlan } from "./planner";
import { analyzeStep } from "./observation";
import { shouldReplan } from "./replanner";
import { traceExecution } from "../infra/tracing";

export async function runAgentLoop(state: AgentState, tools: Tool[]) {
  while (state.status !== "DONE" && state.status !== "FAILED") {
    state.status = "PLANNING";

    logStep("PLANNING", state);

    const plan = createPlan(state.userQuery, state);

    logStep("EXECUTION_PLAN", {
      plan,
    });

    for (const action of plan) {
      const tool = tools.find((tool) => tool.name === action.toolName);

      if (!tool) {
        continue;
      }

      state.status = "EXECUTING";

      const step: AgentStep = {
        thought: `Executing ${tool.name}`,
        selectedTool: tool.name,
        toolInput: action.input,
        retryCount: 0,
      };

      logStep("EXECUTING", {
        tool: tool.name,
      });

      let success = false;

      while (!success) {
        try {
          let executionInput = action.input;

          console.log("state............", state);

          if (executionInput === "__FROM_PREVIOUS__") {
            const previousStep = state.steps[state.steps.length - 1];
            executionInput = previousStep?.toolOutput ?? "";
            console.log("executionInput", executionInput);
          }

          if (executionInput === "__LAST_COMMAND_OUTPUT__") {
            const commandResult = state.workingMemory["run_command"];
            executionInput = JSON.stringify(commandResult, null, 2);
          }

          const result = await tool.execute(executionInput);

          const trace = traceExecution(state);
          console.log(trace);

          const memoryContext = getRecentContext(state);
          logStep("MEMORY_CONTEXT", { memoryContext });

          step.toolOutput = JSON.stringify(result);
          state.steps.push(step);
          state.workingMemory[tool.name] = result;

          state.status = "OBSERVING";
          logStep("OBSERVATION", {
            success: result.success,
            stdout: result.stdout,
            stderr: result.stderr,
            durationMs: result.durationMs,
          });

          const observation = analyzeStep(step);
          logStep("ANALYSIS", { observation });

          if (shouldReplan(observation, state.replanCount ?? 0)) {
            logStep("REPLANNING", { reason: observation.reason });
            state.status = "PLANNING";
            break;
          }

          success = true;
        } catch (error) {
          step.error = String(error);
          state.steps.push(step);
          step.retryCount = (step.retryCount ?? 0) + 1;
          logStep("EXECUTION_FAILED", { retryCount: step.retryCount, error });

          if (shouldRetry(step.retryCount)) {
            state.status = "PLANNING";
            logStep("RETRYING_EXECUTION", state);
            await sleep(1000);
            continue;
          }

          state.status = "FAILED";
          logStep("FAILED", { error });
          break;
        }
      }
    }

    if (state.status !== "FAILED") {
      state.status = "DONE";
    }

    const reflection = reflectOnFailures(state);

    logStep("REFLECTION", {
      reflection,
    });

    return state;
  }
}
