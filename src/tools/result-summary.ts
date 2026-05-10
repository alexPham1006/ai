import { Tool } from "../agent/tool";

import { ExecutionResult } from "../agent/execution-result";

export const resultSummaryTool: Tool = {
  name: "result_summary",

  description: "Summarizes previous tool outputs",

  async execute(input: string): Promise<ExecutionResult> {
    const start = Date.now();

    return {
      success: true,

      stdout: `
Summary of previous result:

${input}
      `,

      durationMs: Date.now() - start,
    };
  },
};
