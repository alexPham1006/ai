import { Tool } from "./tools";

export function selectTool(query: string, tools: Tool[]): Tool | undefined {
  const normalizedQuery = query.toLowerCase();

  if (normalizedQuery.includes("calculate")) {
    return tools.find((tool) => tool.name === "calculator");
  }

  return undefined;
}
