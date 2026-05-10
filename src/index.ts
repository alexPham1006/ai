import { tools } from "./agent/tools";

import { logStep } from "./infra/logger";

import { AgentState } from "./agent/state";

async function main() {
  const state: AgentState = {
    userQuery: "calculate 2 + 2",

    status: "IDLE",

    steps: [],
  };

  logStep("INITIAL_STATE", state);

  const calculator = tools.find((tool) => tool.name === "calculator");

  if (!calculator) {
    throw new Error("Calculator tool not found");
  }

  const input = "2 + ";

  state.status = "EXECUTING";

  state.steps.push({
    thought: "Need to calculate mathematical expression",

    selectedTool: "calculator",

    toolInput: input,
  });

  logStep("STATE_BEFORE_EXECUTION", state);

  try {
    const result = await calculator.execute(input);

    state.status = "OBSERVING";

    state.steps[state.steps.length - 1].toolOutput = result;
  } catch (error) {
    state.status = "FAILED";

    state.steps[state.steps.length - 1].error = String(error);
  }

  logStep("STATE_AFTER_EXECUTION", state);

  state.status = "DONE";

  logStep("FINAL_STATE", state);
}

main();
