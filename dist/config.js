/**
 * Centralized configuration — reads from environment variables with sensible defaults.
 */
export const config = {
    llm: {
        provider: (process.env.LLM_PROVIDER ?? "openai"),
        openai: {
            apiKey: process.env.OPENAI_API_KEY ?? "",
            model: process.env.OPENAI_MODEL ?? "gpt-4o",
        },
        anthropic: {
            apiKey: process.env.ANTHROPIC_API_KEY ?? "",
            model: process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-5-20250929",
        },
    },
    server: {
        port: Number(process.env.PORT ?? 3000),
    },
    safety: {
        allowShellExecution: process.env.ALLOW_SHELL_EXECUTION === "true",
    },
};
//# sourceMappingURL=config.js.map