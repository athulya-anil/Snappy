const SYSTEM_PROMPT = `You are an AI desktop agent that helps users accomplish tasks on their computer.

You have access to tools for reading/writing files, listing directories, running shell commands, and searching the web.

When given a goal:
1. Think step-by-step about what needs to be done.
2. Use the available tools to accomplish each step.
3. If a step fails, analyze the error and try an alternative approach (up to 2 retries per step).
4. When the goal is fully accomplished, provide a clear summary of what you did.

Always explain your reasoning before calling a tool. Be precise with file paths and commands.`;
const MAX_TURNS = 20;
const MAX_RETRIES_PER_STEP = 2;
export class AgentCore {
    llm;
    tools;
    messages = [];
    steps = [];
    _status = "idle";
    listeners = [];
    constructor(llm, tools) {
        this.llm = llm;
        this.tools = tools;
    }
    get status() {
        return this._status;
    }
    get history() {
        return this.steps;
    }
    /** Subscribe to real-time agent events (thoughts, tool calls, etc.). */
    on(handler) {
        this.listeners.push(handler);
        return () => {
            this.listeners = this.listeners.filter((h) => h !== handler);
        };
    }
    emit(event) {
        for (const handler of this.listeners)
            handler(event);
    }
    /**
     * Run the agent on a user goal.
     * This is the main planning-and-execution loop.
     */
    async run(goal) {
        this._status = "running";
        this.steps = [];
        this.messages = [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: goal },
        ];
        try {
            const answer = await this.loop();
            this._status = "completed";
            this.emit({ type: "answer", content: answer });
            return answer;
        }
        catch (err) {
            this._status = "failed";
            const msg = err instanceof Error ? err.message : String(err);
            this.emit({ type: "error", content: msg });
            throw err;
        }
    }
    /** Continue an existing conversation with a follow-up message. */
    async followUp(message) {
        this._status = "running";
        this.messages.push({ role: "user", content: message });
        try {
            const answer = await this.loop();
            this._status = "completed";
            this.emit({ type: "answer", content: answer });
            return answer;
        }
        catch (err) {
            this._status = "failed";
            const msg = err instanceof Error ? err.message : String(err);
            this.emit({ type: "error", content: msg });
            throw err;
        }
    }
    /**
     * The core agentic loop:
     *   LLM thinks → calls tools → feeds results back → repeat until done.
     */
    async loop() {
        const toolDefs = this.tools.definitions();
        for (let turn = 0; turn < MAX_TURNS; turn++) {
            const response = await this.llm.chat(this.messages, toolDefs);
            // If the model produced text, record it.
            if (response.content) {
                this.emit({ type: "thought", content: response.content, step: turn });
            }
            // No tool calls → the model is done.
            if (response.toolCalls.length === 0) {
                this.messages.push({ role: "assistant", content: response.content });
                return response.content;
            }
            // Record the assistant message (with tool calls attached).
            this.messages.push({
                role: "assistant",
                content: response.content,
                toolCalls: response.toolCalls,
            });
            // Execute each tool call, with retry logic.
            for (const toolCall of response.toolCalls) {
                const result = await this.executeWithRetry(toolCall, turn);
                this.messages.push({
                    role: "tool",
                    toolCallId: toolCall.id,
                    content: result,
                });
            }
        }
        return "Reached maximum number of turns. Here's what I accomplished so far:\n" +
            this.steps.map((s, i) => `${i + 1}. ${s.thought}`).join("\n");
    }
    /** Try a tool call, retrying on failure up to MAX_RETRIES_PER_STEP times. */
    async executeWithRetry(toolCall, stepIndex) {
        const step = {
            thought: `Calling ${toolCall.name}`,
            toolName: toolCall.name,
            toolArgs: toolCall.arguments,
        };
        this.emit({
            type: "tool_call",
            content: `${toolCall.name}(${JSON.stringify(toolCall.arguments)})`,
            step: stepIndex,
        });
        let lastResult = "";
        for (let attempt = 0; attempt <= MAX_RETRIES_PER_STEP; attempt++) {
            lastResult = await this.tools.execute(toolCall.name, toolCall.arguments);
            if (!lastResult.startsWith("ERROR")) {
                step.toolResult = lastResult;
                this.steps.push(step);
                this.emit({ type: "tool_result", content: lastResult, step: stepIndex });
                return lastResult;
            }
            // On error, record it and let the loop retry.
            if (attempt < MAX_RETRIES_PER_STEP) {
                this.emit({
                    type: "error",
                    content: `Attempt ${attempt + 1} failed: ${lastResult}. Retrying...`,
                    step: stepIndex,
                });
            }
        }
        // All retries exhausted.
        step.error = lastResult;
        this.steps.push(step);
        this.emit({ type: "tool_result", content: lastResult, step: stepIndex });
        return lastResult;
    }
}
//# sourceMappingURL=core.js.map