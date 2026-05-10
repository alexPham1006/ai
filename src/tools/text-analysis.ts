import { Tool } from "../agent/tool";

export const textAnalysisTool: Tool = {
  name: "text_analysis",

  description: "Analyzes text statistics",

  async execute(input: string): Promise<string> {
    const wordCount = input.split(" ").length;

    const charCount = input.length;

    return JSON.stringify({
      wordCount,
      charCount,
    });
  },
};
