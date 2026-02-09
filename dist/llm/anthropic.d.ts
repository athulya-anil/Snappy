import type { ToolDefinition } from "../tools/types.js";
import type { LLMProvider, LLMResponse, Message } from "./provider.js";
export declare class AnthropicProvider implements LLMProvider {
    private client;
    private model;
    constructor();
    chat(messages: Message[], tools: ToolDefinition[]): Promise<LLMResponse>;
    private toAnthropic;
}
//# sourceMappingURL=anthropic.d.ts.map