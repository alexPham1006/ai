import { Tool } from "../agent/tool";

import { ExecutionResult } from "../agent/execution-result";

export const calculatorTool: Tool = {
  name: "calculator",

  description: "Performs basic mathematical calculations",

  async execute(input: string): Promise<ExecutionResult> {
    const start = Date.now();

    try {
      const result = eval(input);

      return {
        success: true,
        stdout: result.toString(),
        durationMs: Date.now() - start,
      };
    } catch (error) {
      return {
        success: false,
        stderr: error instanceof Error ? error.message : "Calculation failed",
        durationMs: Date.now() - start,
      };
    }
  },
};
