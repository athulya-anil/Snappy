import { z } from "zod";
import type { Tool } from "./types.js";

export const searchWebTool: Tool = {
  name: "search_web",
  description:
    "Search the web using DuckDuckGo Instant Answer API and return a text summary.",
  parameters: z.object({
    query: z.string().describe("The search query."),
  }),
  async execute({ query }) {
    const url = `https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1`;
    const res = await fetch(url);
    if (!res.ok) return `Search failed: ${res.status} ${res.statusText}`;

    const data = (await res.json()) as {
      Abstract?: string;
      AbstractText?: string;
      RelatedTopics?: Array<{ Text?: string }>;
    };

    const parts: string[] = [];
    if (data.AbstractText) parts.push(data.AbstractText);
    for (const topic of data.RelatedTopics?.slice(0, 5) ?? []) {
      if (topic.Text) parts.push(`- ${topic.Text}`);
    }
    return parts.length > 0 ? parts.join("\n\n") : "No results found.";
  },
};
