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
};

export type AgentState = {
  userQuery: string;

  status: AgentStatus;

  steps: AgentStep[];
};
