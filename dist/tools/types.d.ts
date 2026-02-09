import { z } from "zod";
/**
 * Every tool the agent can invoke must satisfy this interface.
 *
 * To add a new tool:
 *   1. Create a file in src/tools/ that exports a `Tool`.
 *   2. Register it in src/tools/registry.ts.
 *
 * `parameters` is a Zod schema so we get runtime validation *and* can
 * auto-generate the JSON-Schema that LLMs need for function-calling.
 */
export interface Tool<TParams extends z.ZodTypeAny = z.ZodTypeAny> {
    /** Unique identifier the LLM will reference (snake_case). */
    name: string;
    /** One-line description shown to the LLM in the system prompt. */
    description: string;
    /** Zod schema that validates + types the parameters object. */
    parameters: TParams;
    /** Execute the tool. Receives already-validated params. */
    execute(params: z.infer<TParams>): Promise<string>;
}
/** The shape we hand to the LLM as a function definition. */
export interface ToolDefinition {
    name: string;
    description: string;
    parameters: Record<string, unknown>;
}
//# sourceMappingURL=types.d.ts.map