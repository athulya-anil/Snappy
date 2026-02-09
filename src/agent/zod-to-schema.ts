import type { z } from "zod";

/**
 * Minimal Zod → JSON-Schema converter.
 * Handles the subset we actually use (object with string fields).
 * For production you'd use `zod-to-json-schema` from npm — this avoids the extra dep.
 */
export function zodToJsonSchema(schema: z.ZodTypeAny): Record<string, unknown> {
  const def = schema._def;

  if (def.typeName === "ZodObject") {
    const shape = (schema as z.ZodObject<z.ZodRawShape>).shape;
    const properties: Record<string, unknown> = {};
    const required: string[] = [];

    for (const [key, value] of Object.entries(shape)) {
      const field = value as z.ZodTypeAny;
      properties[key] = zodToJsonSchema(field);
      if (!field.isOptional()) required.push(key);
    }

    return { type: "object", properties, required };
  }

  if (def.typeName === "ZodString") {
    const result: Record<string, unknown> = { type: "string" };
    if (def.description) result.description = def.description;
    return result;
  }

  if (def.typeName === "ZodNumber") {
    const result: Record<string, unknown> = { type: "number" };
    if (def.description) result.description = def.description;
    return result;
  }

  if (def.typeName === "ZodBoolean") {
    return { type: "boolean" };
  }

  if (def.typeName === "ZodArray") {
    return { type: "array", items: zodToJsonSchema(def.type) };
  }

  return { type: "string" };
}
