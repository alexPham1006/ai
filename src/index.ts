import { AgentState } from "./agent/state";
import { runAgentLoop } from "./agent/loop";
import { tools } from "./agent/tool";
import { createExecutionId } from "./infra/id";

async function main() {
  const state: AgentState = {
    executionId: createExecutionId(),
    userQuery: "calculate 2 + 2 summarize",
    status: "IDLE",
    steps: [],
    replanCount: 0,
    workingMemory: {},
  };

  const finalState = await runAgentLoop(state, tools);

  console.log("\nFINAL RESULT:\n");

  console.dir(finalState, {
    depth: null,
  });
}

main();
