import { exec } from "child_process";
import util from "util";
import { Tool } from "../agent/tool";
import { ALLOWED_COMMANDS } from "./shell-allowlist";
import { ExecutionResult } from "../agent/execution-result";

const execAsync = util.promisify(exec);

export const runCommandTool: Tool = {
  name: "run_command",
  description: "Runs safe shell commands",
  async execute(input: string): Promise<ExecutionResult> {
    const start = Date.now();
    const command = input.split(" ")[0];

    if (!ALLOWED_COMMANDS.includes(command)) {
      throw new Error("Command not allowed");
    }

    try {
      const { stdout, stderr } = await execAsync(input, {
        cwd: "./sandbox",
        timeout: 5000,
      });

      return {
        success: true,
        stdout,
        stderr,
        durationMs: Date.now() - start,
      };
    } catch (error) {
      return {
        success: false,
        stderr: String(error),
        durationMs: Date.now() - start,
      };
    }
  },
};
