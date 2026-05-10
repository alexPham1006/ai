import { Tool } from "../agent/tool";

export const calculatorTool: Tool = {
  name: "calculator",
  description: "Performs basic mathematical calculations",

  async execute(input: string): Promise<string> {
    const result = eval(input);

    return result.toString();
  },
};
