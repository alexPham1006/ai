import fs from "fs/promises";
import { Tool } from "../agent/tool";
import { ExecutionResult } from "../agent/execution-result";

export const writeFileTool: Tool = {
  name: "write_file",

  description: "Writes content to file",

  async execute(input: string): Promise<ExecutionResult> {
    const start = Date.now();

    try {
      if (input.includes("..")) {
        throw new Error("Invalid path");
      }

      const [filename, ...contentParts] = input.split("|");

      if (!filename?.trim()) {
        throw new Error("Filename is required");
      }

      const content = contentParts.join("|");
      await fs.writeFile(`sandbox/${filename}`, content);

      return {
        success: true,
        stdout: `File written: ${filename}`,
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
