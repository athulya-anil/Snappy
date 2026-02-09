import type { z } from "zod";
/**
 * Minimal Zod → JSON-Schema converter.
 * Handles the subset we actually use (object with string fields).
 * For production you'd use `zod-to-json-schema` from npm — this avoids the extra dep.
 */
export declare function zodToJsonSchema(schema: z.ZodTypeAny): Record<string, unknown>;
//# sourceMappingURL=zod-to-schema.d.ts.map