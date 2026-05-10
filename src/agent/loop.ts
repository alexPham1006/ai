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

      // try {
      // const result = await tool.execute(action.input);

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

          const result = await tool.execute(executionInput);

          const trace = traceExecution(state);
          console.log(trace);

          const memoryContext = getRecentContext(state);
          logStep("MEMORY_CONTEXT", { memoryContext });

          step.toolOutput = result;
          state.steps.push(step);
          state.workingMemory[tool.name] = result;

          state.status = "OBSERVING";
          logStep("OBSERVATION", { result });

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

          logStep("EXECUTION_FAILED", {
            retryCount: step.retryCount,

            error,
          });

          if (shouldRetry(step.retryCount)) {
            state.status = "PLANNING";

            logStep("RETRYING_EXECUTION", state);

            await sleep(1000);

            continue;
          }

          state.status = "FAILED";

          logStep("FAILED", {
            error,
          });

          break;
        }
      }

      //   step.toolOutput = result;

      //   state.status = "OBSERVING";

      //   logStep("OBSERVATION", {
      //     result,
      //   });
      // } catch (error) {
      //   step.error = String(error);

      //   state.status = "FAILED";

      //   logStep("FAILED", {
      //     error,
      //   });

      //   break;
      // }
    }

    if (state.status !== "FAILED") {
      state.status = "DONE";
    }

    //   if (!plan) {
    //     state.status = "FAILED";

    //     state.steps.push({
    //       thought: "No suitable plan found",
    //       error: "Plan generation failed",
    //     });

    //     break;
    //   }

    //   state.status = "EXECUTING";

    //   const input = state.userQuery.replace("calculate", "");

    //   let currentStep = state.steps[state.steps.length - 1];

    //   const isRetrying =
    //     currentStep &&
    //     currentStep.error &&
    //     shouldRetry(currentStep.retryCount ?? 0);

    //   if (!isRetrying) {
    //     currentStep = {
    //       thought: "Selected calculator tool",
    //       selectedTool: tool.name,
    //       toolInput: input,
    //       retryCount: 0,
    //     };

    //     state.steps.push(currentStep);
    //   }

    //   logStep("EXECUTING", state);

    //   try {
    //     const memoryContext = getRecentContext(state);

    //     logStep("MEMORY_CONTEXT", {
    //       memoryContext,
    //     });

    //     const result = await tool.execute(input);

    //     state.status = "OBSERVING";

    //     state.steps[state.steps.length - 1].toolOutput = result;

    //     logStep("OBSERVING", state);

    //     state.status = "DONE";
    //   } catch (error) {
    //     const currentStep = state.steps[state.steps.length - 1];

    //     currentStep.error = String(error);

    //     currentStep.retryCount = (currentStep.retryCount ?? 0) + 1;

    //     logStep("EXECUTION_FAILED", {
    //       retryCount: currentStep.retryCount,
    //       error,
    //     });

    //     if (shouldRetry(currentStep.retryCount)) {
    //       state.status = "PLANNING";

    //       logStep("RETRYING_EXECUTION", state);

    //       await sleep(1000);
    //       continue;
    //     }

    //     state.status = "FAILED";

    //     logStep("FAILED", state);
    //   }
    // }

    const reflection = reflectOnFailures(state);

    logStep("REFLECTION", {
      reflection,
    });

    return state;
  }
}
