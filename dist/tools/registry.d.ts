import type { Tool, ToolDefinition } from "./types.js";
export declare class ToolRegistry {
    private tools;
    constructor(tools?: Tool[]);
    register(tool: Tool): void;
    get(name: string): Tool | undefined;
    /** Returns the JSON-Schema definitions the LLM needs for function-calling. */
    definitions(): ToolDefinition[];
    /** Validate params and execute a tool by name. */
    execute(name: string, rawParams: unknown): Promise<string>;
}
//# sourceMappingURL=registry.d.ts.map