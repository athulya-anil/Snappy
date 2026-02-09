import fs from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
export const writeFileTool = {
    name: "write_file",
    description: "Write content to a file, creating parent directories if needed.",
    parameters: z.object({
        path: z.string().describe("Absolute or relative file path to write."),
        content: z.string().describe("The full content to write."),
    }),
    async execute({ path: filePath, content }) {
        const resolved = path.resolve(filePath);
        await fs.mkdir(path.dirname(resolved), { recursive: true });
        await fs.writeFile(resolved, content, "utf-8");
        return `Wrote ${content.length} bytes to ${resolved}`;
    },
};
//# sourceMappingURL=write-file.js.map