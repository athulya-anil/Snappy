import { zodToJsonSchema } from "../agent/zod-to-schema.js";
import { readFileTool } from "./read-file.js";
import { writeFileTool } from "./write-file.js";
import { listFilesTool } from "./list-files.js";
import { executeCommandTool } from "./execute-command.js";
import { searchWebTool } from "./search-web.js";
/**
 * Central registry: maps tool names → tool implementations.
 *
 * To add a new tool, import it and push it into `defaultTools`.
 */
const defaultTools = [
    readFileTool,
    writeFileTool,
    listFilesTool,
    executeCommandTool,
    searchWebTool,
];
export class ToolRegistry {
    tools = new Map();
    constructor(tools = defaultTools) {
        for (const tool of tools)
            this.register(tool);
    }
    register(tool) {
        this.tools.set(tool.name, tool);
    }
    get(name) {
        return this.tools.get(name);
    }
    /** Returns the JSON-Schema definitions the LLM needs for function-calling. */
    definitions() {
        return [...this.tools.values()].map((t) => ({
            name: t.name,
            description: t.description,
            parameters: zodToJsonSchema(t.parameters),
        }));
    }
    /** Validate params and execute a tool by name. */
    async execute(name, rawParams) {
        const tool = this.tools.get(name);
        if (!tool)
            return `ERROR: Unknown tool "${name}"`;
        const parsed = tool.parameters.safeParse(rawParams);
        if (!parsed.success) {
            return `ERROR: Invalid parameters for "${name}": ${parsed.error.message}`;
        }
        try {
            return await tool.execute(parsed.data);
        }
        catch (err) {
            const msg = err instanceof Error ? err.message : String(err);
            return `ERROR executing "${name}": ${msg}`;
        }
    }
}
//# sourceMappingURL=registry.js.map