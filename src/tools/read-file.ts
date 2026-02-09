import fs from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import type { Tool } from "./types.js";

export const readFileTool: Tool = {
  name: "read_file",
  description: "Read the full contents of a file at the given path.",
  parameters: z.object({
    path: z.string().describe("Absolute or relative file path to read."),
  }),
  async execute({ path: filePath }) {
    const resolved = path.resolve(filePath);
    const content = await fs.readFile(resolved, "utf-8");
    return content;
  },
};
