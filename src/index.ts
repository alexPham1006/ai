import { tools } from "./agent/tools";

import { logStep } from "./infra/logger";

async function main() {
  logStep("RUNTIME_START", {
    timestamp: new Date().toISOString(),
  });

  const calculator = tools.find((tool) => tool.name === "calculator");

  if (!calculator) {
    throw new Error("Calculator tool not found");
  }

  logStep("TOOL_SELECTED", {
    tool: calculator.name,
  });

  const input = "2 + 2";

  logStep("TOOL_EXECUTION", {
    input,
  });

  const result = await calculator.execute(input);

  logStep("TOOL_RESULT", {
    result,
  });
}

main();
