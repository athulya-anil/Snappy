import type { ToolDefinition } from "../tools/types.js";
/** A single message in the conversation. */
export type Message = {
    role: "system";
    content: string;
} | {
    role: "user";
    content: string;
} | {
    role: "assistant";
    content: string;
    toolCalls?: ToolCall[];
} | {
    role: "tool";
    toolCallId: string;
    content: string;
};
export interface ToolCall {
    id: string;
    name: string;
    arguments: Record<string, unknown>;
}
/** What the LLM returns after one completion. */
export interface LLMResponse {
    content: string;
    toolCalls: ToolCall[];
    /** True when the model considers the turn complete (no more tool calls). */
    done: boolean;
}
/**
 * Provider-agnostic interface. Implementations live in openai.ts / anthropic.ts.
 */
export interface LLMProvider {
    chat(messages: Message[], tools: ToolDefinition[]): Promise<LLMResponse>;
}
//# sourceMappingURL=provider.d.ts.map