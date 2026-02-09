import type { LLMProvider } from "../llm/provider.js";
import type { ToolRegistry } from "../tools/registry.js";
import type { AgentEvent, AgentStatus, AgentStep } from "./types.js";
export declare class AgentCore {
    private llm;
    private tools;
    private messages;
    private steps;
    private _status;
    private listeners;
    constructor(llm: LLMProvider, tools: ToolRegistry);
    get status(): AgentStatus;
    get history(): readonly AgentStep[];
    /** Subscribe to real-time agent events (thoughts, tool calls, etc.). */
    on(handler: (event: AgentEvent) => void): () => void;
    private emit;
    /**
     * Run the agent on a user goal.
     * This is the main planning-and-execution loop.
     */
    run(goal: string): Promise<string>;
    /** Continue an existing conversation with a follow-up message. */
    followUp(message: string): Promise<string>;
    /**
     * The core agentic loop:
     *   LLM thinks → calls tools → feeds results back → repeat until done.
     */
    private loop;
    /** Try a tool call, retrying on failure up to MAX_RETRIES_PER_STEP times. */
    private executeWithRetry;
}
//# sourceMappingURL=core.d.ts.map