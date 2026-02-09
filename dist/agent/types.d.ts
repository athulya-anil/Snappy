/** Tracks one step the agent decided to take. */
export interface AgentStep {
    thought: string;
    toolName?: string;
    toolArgs?: Record<string, unknown>;
    toolResult?: string;
    error?: string;
}
/** Overall status of an agent run. */
export type AgentStatus = "idle" | "running" | "completed" | "failed";
/** Emitted during execution so callers can stream progress. */
export interface AgentEvent {
    type: "thought" | "tool_call" | "tool_result" | "answer" | "error";
    content: string;
    step?: number;
}
//# sourceMappingURL=types.d.ts.map