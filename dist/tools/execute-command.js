import { execSync } from "node:child_process";
import { z } from "zod";
import { config } from "../config.js";
export const executeCommandTool = {
    name: "execute_command",
    description: "Run a shell command and return its stdout. " +
        "Only available when ALLOW_SHELL_EXECUTION=true. " +
        "Use with caution — never run destructive commands without user confirmation.",
    parameters: z.object({
        command: z.string().describe("The shell command to execute."),
    }),
    async execute({ command }) {
        if (!config.safety.allowShellExecution) {
            return "ERROR: Shell execution is disabled. Set ALLOW_SHELL_EXECUTION=true to enable.";
        }
        const stdout = execSync(command, {
            encoding: "utf-8",
            timeout: 30_000,
            maxBuffer: 1024 * 1024,
        });
        return stdout;
    },
};
//# sourceMappingURL=execute-command.js.map