import { zodToJsonSchema } from "../agent/zod-to-schema.js";
import type { Tool, ToolDefinition } from "./types.js";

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
const defaultTools: Tool[] = [
  readFileTool,
  writeFileTool,
  listFilesTool,
  executeCommandTool,
  searchWebTool,
];

export class ToolRegistry {
  private tools = new Map<string, Tool>();

  constructor(tools: Tool[] = defaultTools) {
    for (const tool of tools) this.register(tool);
  }

  register(tool: Tool): void {
    this.tools.set(tool.name, tool);
  }

  get(name: string): Tool | undefined {
    return this.tools.get(name);
  }

  /** Returns the JSON-Schema definitions the LLM needs for function-calling. */
  definitions(): ToolDefinition[] {
    return [...this.tools.values()].map((t) => ({
      name: t.name,
      description: t.description,
      parameters: zodToJsonSchema(t.parameters),
    }));
  }

  /** Validate params and execute a tool by name. */
  async execute(name: string, rawParams: unknown): Promise<string> {
    const tool = this.tools.get(name);
    if (!tool) return `ERROR: Unknown tool "${name}"`;

    const parsed = tool.parameters.safeParse(rawParams);
    if (!parsed.success) {
      return `ERROR: Invalid parameters for "${name}": ${parsed.error.message}`;
    }

    try {
      return await tool.execute(parsed.data);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return `ERROR executing "${name}": ${msg}`;
    }
  }
}
