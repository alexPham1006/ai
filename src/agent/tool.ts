import { calculatorTool } from "../tools/calculator";
import { listFilesTool } from "../tools/list-files";
import { readFileTool } from "../tools/read-file";
import { resultSummaryTool } from "../tools/result-summary";
import { runCommandTool } from "../tools/run-command";
import { textAnalysisTool } from "../tools/text-analysis";
import { writeFileTool } from "../tools/write-file";
import { ExecutionResult } from "./execution-result";

export type Tool = {
  name: string;
  description: string;
  execute(input: string): Promise<ExecutionResult>;
};

export const tools: Tool[] = [
  calculatorTool,
  textAnalysisTool,
  resultSummaryTool,

  readFileTool,
  writeFileTool,
  listFilesTool,
  runCommandTool,
];
