import fs from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
export const listFilesTool = {
    name: "list_files",
    description: "List files and directories in the given directory. Returns names with a trailing / for directories.",
    parameters: z.object({
        directory: z.string().describe("Absolute or relative directory path."),
    }),
    async execute({ directory }) {
        const resolved = path.resolve(directory);
        const entries = await fs.readdir(resolved, { withFileTypes: true });
        const names = entries.map((e) => (e.isDirectory() ? `${e.name}/` : e.name));
        return names.join("\n");
    },
};
//# sourceMappingURL=list-files.js.map