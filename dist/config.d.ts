/**
 * Centralized configuration — reads from environment variables with sensible defaults.
 */
export declare const config: {
    readonly llm: {
        readonly provider: "openai" | "anthropic";
        readonly openai: {
            readonly apiKey: string;
            readonly model: string;
        };
        readonly anthropic: {
            readonly apiKey: string;
            readonly model: string;
        };
    };
    readonly server: {
        readonly port: number;
    };
    readonly safety: {
        readonly allowShellExecution: boolean;
    };
};
//# sourceMappingURL=config.d.ts.map