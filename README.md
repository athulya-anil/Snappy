# Snappy

The Snappy AI Desktop Agent Framework. Think of it as a minimal, extensible skeleton for Claude Code-style agents.

## Future Direction

*   **Enhanced Autonomy:** Deeper ReAct loops with multi-file edit capabilities.
*   **Performance:** Optimized streaming and faster tool execution.
*   **Plugin Ecosystem:** Community-driven tool registry.
*   **Safe Execution:** Sandboxed environments for untrusted code execution.

## Architecture

```
src/
├── index.ts              # Entry point — starts the Hono server
├── server.ts             # HTTP API (REST + SSE streaming)
├── config.ts             # Environment-based configuration
├── agent/
│   ├── core.ts           # AgentCore — conversation loop & planning
│   ├── types.ts          # AgentStep, AgentEvent, AgentStatus
│   └── zod-to-schema.ts  # Minimal Zod → JSON-Schema converter
├── llm/
│   ├── provider.ts       # Provider-agnostic LLM interface
│   ├── openai.ts         # OpenAI implementation (GPT-4o)
│   ├── anthropic.ts      # Anthropic implementation (Claude)
│   └── index.ts          # Factory that reads LLM_PROVIDER env var
└── tools/
    ├── types.ts           # Tool interface (Zod-based params)
    ├── registry.ts        # Tool registry — lookup, validate, execute
    ├── read-file.ts       # Read a file's contents
    ├── write-file.ts      # Write/create a file
    ├── list-files.ts      # List directory entries
    ├── execute-command.ts # Run a shell command (gated)
    └── search-web.ts      # DuckDuckGo Instant Answer search
```

## Quick Start

```bash
# 1. Install dependencies
pnpm install

# 2. Configure your API key
cp .env.example .env
# Edit .env and set your OPENAI_API_KEY or ANTHROPIC_API_KEY

# 3. Start the server
pnpm dev
```

## Configuration

All config is via environment variables (see `.env.example`):

| Variable | Default | Description |
|---|---|---|
| `LLM_PROVIDER` | `openai` | `"openai"` or `"anthropic"` |
| `OPENAI_API_KEY` | — | Your OpenAI API key |
| `OPENAI_MODEL` | `gpt-4o` | OpenAI model to use |
| `ANTHROPIC_API_KEY` | — | Your Anthropic API key |
| `ANTHROPIC_MODEL` | `claude-sonnet-4-5-20250929` | Anthropic model to use |
| `PORT` | `3000` | Server port |
| `ALLOW_SHELL_EXECUTION` | `false` | Enable the `execute_command` tool |

## API

### `POST /run`
Start a new agent session with a goal.

```bash
curl -X POST http://localhost:3000/run \
  -H "Content-Type: application/json" \
  -d '{"goal": "List all TypeScript files in the current directory and count them"}'
```

### `POST /run/stream`
Same as `/run` but returns Server-Sent Events for real-time progress.

```bash
curl -N -X POST http://localhost:3000/run/stream \
  -H "Content-Type: application/json" \
  -d '{"goal": "Read package.json and summarize the dependencies"}'
```

### `POST /follow-up`
Continue the current conversation.

```bash
curl -X POST http://localhost:3000/follow-up \
  -H "Content-Type: application/json" \
  -d '{"message": "Now add a test script to it"}'
```

### `GET /tools`
List all registered tools and their schemas.

### `GET /health`
Health check.

## Adding a New Tool

1. Create a file in `src/tools/`:

```typescript
// src/tools/my-tool.ts
import { z } from "zod";
import type { Tool } from "./types.js";

export const myTool: Tool = {
  name: "my_tool",
  description: "Does something useful.",
  parameters: z.object({
    input: z.string().describe("What to process."),
  }),
  async execute({ input }) {
    // Your logic here
    return `Processed: ${input}`;
  },
};
```

2. Register it in `src/tools/registry.ts`:

```typescript
import { myTool } from "./my-tool.js";

const defaultTools: Tool[] = [
  // ...existing tools
  myTool,
];
```

That's it. The tool is automatically available to the LLM with validated parameters.

## How the Agent Loop Works

```
User Goal
    ↓
┌─────────────────────────────────┐
│  LLM receives goal + tool list  │
│  Returns: thought + tool calls  │
└──────────┬──────────────────────┘
           ↓
┌─────────────────────────────────┐
│  Execute each tool call         │
│  (with up to 2 retries on err) │
└──────────┬──────────────────────┘
           ↓
┌─────────────────────────────────┐
│  Feed results back to LLM      │
│  Repeat until done or 20 turns │
└─────────────────────────────────┘
           ↓
      Final Answer
```

The `AgentCore` class manages conversation history, so multi-turn follow-ups work naturally.

## License

MIT
