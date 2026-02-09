import { Hono } from "hono";
import { cors } from "hono/cors";
import { AgentCore } from "./agent/core.js";
import { createLLMProvider } from "./llm/index.js";
import { ToolRegistry } from "./tools/registry.js";
export function createServer() {
    const app = new Hono();
    app.use("*", cors());
    // One agent instance per server for now. A production system would
    // manage sessions/agent instances per user.
    const tools = new ToolRegistry();
    const llm = createLLMProvider();
    const agent = new AgentCore(llm, tools);
    /** Health check */
    app.get("/health", (c) => c.json({ status: "ok" }));
    /** List available tools */
    app.get("/tools", (c) => c.json(tools.definitions()));
    /** Start a new agent run with a goal */
    app.post("/run", async (c) => {
        const body = await c.req.json();
        if (!body.goal)
            return c.json({ error: "Missing 'goal' field" }, 400);
        try {
            const result = await agent.run(body.goal);
            return c.json({
                status: agent.status,
                result,
                steps: agent.history,
            });
        }
        catch (err) {
            const msg = err instanceof Error ? err.message : String(err);
            return c.json({ status: "failed", error: msg, steps: agent.history }, 500);
        }
    });
    /** Send a follow-up message to the current conversation */
    app.post("/follow-up", async (c) => {
        const body = await c.req.json();
        if (!body.message)
            return c.json({ error: "Missing 'message' field" }, 400);
        try {
            const result = await agent.followUp(body.message);
            return c.json({
                status: agent.status,
                result,
                steps: agent.history,
            });
        }
        catch (err) {
            const msg = err instanceof Error ? err.message : String(err);
            return c.json({ status: "failed", error: msg, steps: agent.history }, 500);
        }
    });
    /** SSE endpoint for streaming agent events */
    app.post("/run/stream", async (c) => {
        const body = await c.req.json();
        if (!body.goal)
            return c.json({ error: "Missing 'goal' field" }, 400);
        return new Response(new ReadableStream({
            async start(controller) {
                const encoder = new TextEncoder();
                const send = (data) => {
                    controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
                };
                const unsub = agent.on((event) => send(event));
                try {
                    const result = await agent.run(body.goal);
                    send({ type: "done", result });
                }
                catch (err) {
                    const msg = err instanceof Error ? err.message : String(err);
                    send({ type: "error", content: msg });
                }
                finally {
                    unsub();
                    controller.close();
                }
            },
        }), {
            headers: {
                "Content-Type": "text/event-stream",
                "Cache-Control": "no-cache",
                Connection: "keep-alive",
            },
        });
    });
    return app;
}
//# sourceMappingURL=server.js.map