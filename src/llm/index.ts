import { config } from "../config.js";
import type { LLMProvider } from "./provider.js";
import { OpenAIProvider } from "./openai.js";
import { AnthropicProvider } from "./anthropic.js";

/** Factory: returns the provider selected by LLM_PROVIDER env var. */
export function createLLMProvider(): LLMProvider {
  switch (config.llm.provider) {
    case "anthropic":
      return new AnthropicProvider();
    case "openai":
    default:
      return new OpenAIProvider();
  }
}

export type { LLMProvider, LLMResponse, Message, ToolCall } from "./provider.js";
