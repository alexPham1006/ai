import { calculatorTool } from "../tools/calculator";
import { resultSummaryTool } from "../tools/result-summary";
import { textAnalysisTool } from "../tools/text-analysis";

export type Tool = {
  name: string;
  description: string;
  execute(input: string): Promise<string>;
};

export const tools: Tool[] = [
  calculatorTool,
  textAnalysisTool,
  resultSummaryTool,
];
