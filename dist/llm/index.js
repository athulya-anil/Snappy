import { config } from "../config.js";
import { OpenAIProvider } from "./openai.js";
import { AnthropicProvider } from "./anthropic.js";
/** Factory: returns the provider selected by LLM_PROVIDER env var. */
export function createLLMProvider() {
    switch (config.llm.provider) {
        case "anthropic":
            return new AnthropicProvider();
        case "openai":
        default:
            return new OpenAIProvider();
    }
}
//# sourceMappingURL=index.js.map