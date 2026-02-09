import OpenAI from "openai";
import { config } from "../config.js";
export class OpenAIProvider {
    client;
    model;
    constructor() {
        this.client = new OpenAI({ apiKey: config.llm.openai.apiKey });
        this.model = config.llm.openai.model;
    }
    async chat(messages, tools) {
        const openaiMessages = messages.map((m) => this.toOpenAI(m));
        const openaiTools = tools.map((t) => ({
            type: "function",
            function: {
                name: t.name,
                description: t.description,
                parameters: t.parameters,
            },
        }));
        const res = await this.client.chat.completions.create({
            model: this.model,
            messages: openaiMessages,
            tools: openaiTools.length > 0 ? openaiTools : undefined,
        });
        const choice = res.choices[0];
        const msg = choice.message;
        const toolCalls = (msg.tool_calls ?? []).map((tc) => ({
            id: tc.id,
            name: tc.function.name,
            arguments: JSON.parse(tc.function.arguments),
        }));
        return {
            content: msg.content ?? "",
            toolCalls,
            done: choice.finish_reason === "stop",
        };
    }
    toOpenAI(m) {
        switch (m.role) {
            case "system":
                return { role: "system", content: m.content };
            case "user":
                return { role: "user", content: m.content };
            case "assistant": {
                const toolCalls = m.toolCalls?.map((tc) => ({
                    id: tc.id,
                    type: "function",
                    function: { name: tc.name, arguments: JSON.stringify(tc.arguments) },
                }));
                return {
                    role: "assistant",
                    content: m.content,
                    ...(toolCalls?.length ? { tool_calls: toolCalls } : {}),
                };
            }
            case "tool":
                return { role: "tool", tool_call_id: m.toolCallId, content: m.content };
        }
    }
}
//# sourceMappingURL=openai.js.map