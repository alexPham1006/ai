import { Tool } from "../agent/tools";

export const calculatorTool: Tool = {
  name: "calculator",

  description: "Performs basic mathematical calculations",

  async execute(input: string): Promise<string> {
    try {
      const result = eval(input);

      return result.toString();
    } catch (error) {
      return "Calculation failed";
    }
  },
};
