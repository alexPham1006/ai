import { Tool } from "../agent/tool";

export const resultSummaryTool: Tool = {
  name: "result_summary",
  description: "Summarizes previous tool outputs",
  async execute(input: string): Promise<string> {
    return `
      Summary of previous result:

      ${input}
      `;
  },
};
