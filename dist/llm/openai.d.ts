import type { ToolDefinition } from "../tools/types.js";
import type { LLMProvider, LLMResponse, Message } from "./provider.js";
export declare class OpenAIProvider implements LLMProvider {
    private client;
    private model;
    constructor();
    chat(messages: Message[], tools: ToolDefinition[]): Promise<LLMResponse>;
    private toOpenAI;
}
//# sourceMappingURL=openai.d.ts.map