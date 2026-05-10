import { Tool } from "../agent/tool";

import { ExecutionResult } from "../agent/execution-result";

export const textAnalysisTool: Tool = {
  name: "text_analysis",

  description: "Analyzes text statistics",

  async execute(input: string): Promise<ExecutionResult> {
    const start = Date.now();

    try {
      const wordCount = input.split(" ").length;

      const charCount = input.length;

      return {
        success: true,

        stdout: JSON.stringify({
          wordCount,
          charCount,
        }),

        durationMs: Date.now() - start,
      };
    } catch (error) {
      return {
        success: false,

        stderr: error instanceof Error ? error.message : "Unknown error",

        durationMs: Date.now() - start,
      };
    }
  },
};
