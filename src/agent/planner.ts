import { AgentState } from "./state";

export type PlannedAction = {
  toolName: string;
  input: string;
};

export function createPlan(query: string, state: AgentState): PlannedAction[] {
  const normalizedQuery = query.toLowerCase();

  const actions: PlannedAction[] = [];

  /**
   * =========================================================
   * HISTORY-AWARE FALLBACK
   * =========================================================
   */

  const recentFailures = state.steps.filter((step) => step.error);

  if (recentFailures.length > 2) {
    return [
      {
        toolName: "text_analysis",

        input: "fallback analysis mode",
      },
    ];
  }

  /**
   * =========================================================
   * RUN COMMAND
   * =========================================================
   */

  const wantsRun = normalizedQuery.includes("run");

  const wantsCommandSummary = normalizedQuery.includes("summarize command");

  if (wantsRun) {
    /**
     * Example:
     * "run ls summarize command"
     *
     * Should extract:
     * "ls"
     */

    const match = query.match(/run (.*?)(summarize command|$)/i);

    const commandInput = match?.[1]?.trim() ?? "";

    actions.push({
      toolName: "run_command",

      input: commandInput,
    });
  }

  /**
   * =========================================================
   * COMMAND SUMMARY
   * =========================================================
   */

  if (wantsCommandSummary) {
    actions.push({
      toolName: "result_summary",

      input: "__LAST_COMMAND_OUTPUT__",
    });
  }

  /**
   * =========================================================
   * CALCULATOR
   * =========================================================
   */

  if (normalizedQuery.includes("calculate")) {
    /**
     * Example:
     * "calculate 2 + 2 summarize"
     *
     * Should extract:
     * "2 + 2"
     */

    const calculateMatch = query.match(/calculate(.*?)(summarize|analyze|$)/i);

    const calculateInput = calculateMatch?.[1]?.trim() ?? "";

    actions.push({
      toolName: "calculator",

      input: calculateInput,
    });
  }

  /**
   * =========================================================
   * TEXT ANALYSIS
   * =========================================================
   */

  if (normalizedQuery.includes("analyze")) {
    actions.push({
      toolName: "text_analysis",

      input: query,
    });
  }

  /**
   * =========================================================
   * GENERIC SUMMARY
   * =========================================================
   */

  if (normalizedQuery.includes("summarize") && !wantsCommandSummary) {
    actions.push({
      toolName: "result_summary",

      input: "__FROM_PREVIOUS__",
    });
  }

  /**
   * =========================================================
   * LIST FILES
   * =========================================================
   */

  if (normalizedQuery.includes("list files")) {
    actions.push({
      toolName: "list_files",

      input: "",
    });
  }

  /**
   * =========================================================
   * READ FILE
   * =========================================================
   */

  if (normalizedQuery.includes("read")) {
    /**
     * Example:
     * "read hello.txt"
     */

    const match = query.match(/read (.+)/i);

    const filename = match?.[1]?.trim() ?? "";

    actions.push({
      toolName: "read_file",

      input: filename,
    });
  }

  /**
   * =========================================================
   * WRITE FILE
   * =========================================================
   */

  if (normalizedQuery.includes("write")) {
    /**
     * Example:
     * "write note.txt|hello"
     */

    const match = query.match(/write (.+)/i);

    const writeInput = match?.[1]?.trim() ?? "";

    actions.push({
      toolName: "write_file",

      input: writeInput,
    });
  }

  /**
   * =========================================================
   * DEFAULT FALLBACK
   * =========================================================
   */

  if (actions.length === 0) {
    actions.push({
      toolName: "text_analysis",

      input: query,
    });
  }

  return actions;
}
