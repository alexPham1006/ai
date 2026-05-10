export type Tool = {
  name: string;

  description: string;

  execute(input: string): Promise<string>;
};

import { calculatorTool } from "../tools/calculator";

export const tools: Tool[] = [calculatorTool];
