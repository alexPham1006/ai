import fs from "fs/promises";

import { Tool } from "../agent/tool";

import { ExecutionResult } from "../agent/execution-result";

export const listFilesTool: Tool = {
  name: "list_files",

  description: "Lists sandbox files",

  async execute(): Promise<ExecutionResult> {
    const start = Date.now();

    try {
      const files = await fs.readdir("sandbox");

      return {
        success: true,

        stdout: JSON.stringify(files),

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
