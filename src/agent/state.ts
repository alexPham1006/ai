export type AgentStatus =
  | "IDLE"
  | "PLANNING"
  | "EXECUTING"
  | "OBSERVING"
  | "DONE"
  | "FAILED";

export type AgentStep = {
  thought: string;
  selectedTool?: string;
  toolInput?: string;
  toolOutput?: string;
  error?: string;
  retryCount?: number;
};

export type AgentState = {
  executionId: string;
  userQuery: string;
  status: AgentStatus;
  steps: AgentStep[];
  replanCount?: number;
  workingMemory: Record<string, unknown>;
};
