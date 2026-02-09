import Anthropic from "@anthropic-ai/sdk";
import { config } from "../config.js";
import type { ToolDefinition } from "../tools/types.js";
import type { LLMProvider, LLMResponse, Message, ToolCall } from "./provider.js";

export class AnthropicProvider implements LLMProvider {
  private client: Anthropic;
  private model: string;

  constructor() {
    this.client = new Anthropic({ apiKey: config.llm.anthropic.apiKey });
    this.model = config.llm.anthropic.model;
  }

  async chat(messages: Message[], tools: ToolDefinition[]): Promise<LLMResponse> {
    // Anthropic takes system as a top-level param, not in messages array.
    const systemMsg = messages.find((m) => m.role === "system");
    const nonSystem = messages.filter((m) => m.role !== "system");

    const anthropicTools: Anthropic.Tool[] = tools.map((t) => ({
      name: t.name,
      description: t.description,
      input_schema: t.parameters as Anthropic.Tool.InputSchema,
    }));

    const anthropicMessages = nonSystem.map((m) => this.toAnthropic(m));

    const res = await this.client.messages.create({
      model: this.model,
      max_tokens: 4096,
      system: systemMsg?.content ?? "",
      messages: anthropicMessages,
      tools: anthropicTools.length > 0 ? anthropicTools : undefined,
    });

    let content = "";
    const toolCalls: ToolCall[] = [];

    for (const block of res.content) {
      if (block.type === "text") {
        content += block.text;
      } else if (block.type === "tool_use") {
        toolCalls.push({
          id: block.id,
          name: block.name,
          arguments: block.input as Record<string, unknown>,
        });
      }
    }

    return {
      content,
      toolCalls,
      done: res.stop_reason === "end_turn",
    };
  }

  private toAnthropic(m: Message): Anthropic.MessageParam {
    switch (m.role) {
      case "user":
        return { role: "user", content: m.content };
      case "assistant": {
        const content: Anthropic.ContentBlockParam[] = [];
        if (m.content) content.push({ type: "text", text: m.content });
        for (const tc of m.toolCalls ?? []) {
          content.push({ type: "tool_use", id: tc.id, name: tc.name, input: tc.arguments });
        }
        return { role: "assistant", content };
      }
      case "tool":
        return {
          role: "user",
          content: [{ type: "tool_result", tool_use_id: m.toolCallId, content: m.content }],
        };
      default:
        return { role: "user", content: (m as Message & { content: string }).content };
    }
  }
}
