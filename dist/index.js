import { serve } from "@hono/node-server";
import { config } from "./config.js";
import { createServer } from "./server.js";
const app = createServer();
console.log(`
  ╔══════════════════════════════════════╗
  ║           Snappy v0.1.0             ║
  ╠══════════════════════════════════════╣
  ║  Provider: ${config.llm.provider.padEnd(24)}║
  ║  Port:     ${String(config.server.port).padEnd(24)}║
  ╚══════════════════════════════════════╝
`);
serve({ fetch: app.fetch, port: config.server.port }, (info) => {
    console.log(`  → http://localhost:${info.port}/health`);
    console.log(`  → POST /run        { "goal": "..." }`);
    console.log(`  → POST /run/stream { "goal": "..." }  (SSE)`);
    console.log(`  → POST /follow-up  { "message": "..." }`);
    console.log(`  → GET  /tools\n`);
});
//# sourceMappingURL=index.js.map