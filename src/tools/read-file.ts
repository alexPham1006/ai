import fs from "fs/promises";

import path from "path";

import { Tool } from "../agent/tool";

import { ExecutionResult } from "../agent/execution-result";

export const readFileTool: Tool = {
  name: "read_file",

  description: "Reads file contents",

  async execute(input: string): Promise<ExecutionResult> {
    const start = Date.now();

    try {
      const sandboxRoot = path.resolve("./sandbox");

      const targetPath = path.resolve(sandboxRoot, input);

      if (!targetPath.startsWith(sandboxRoot)) {
        throw new Error("Invalid path");
      }

      const content = await fs.readFile(targetPath, "utf-8");

      return {
        success: true,

        stdout: content,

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
