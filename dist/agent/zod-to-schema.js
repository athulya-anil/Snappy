/**
 * Minimal Zod → JSON-Schema converter.
 * Handles the subset we actually use (object with string fields).
 * For production you'd use `zod-to-json-schema` from npm — this avoids the extra dep.
 */
export function zodToJsonSchema(schema) {
    const def = schema._def;
    if (def.typeName === "ZodObject") {
        const shape = schema.shape;
        const properties = {};
        const required = [];
        for (const [key, value] of Object.entries(shape)) {
            const field = value;
            properties[key] = zodToJsonSchema(field);
            if (!field.isOptional())
                required.push(key);
        }
        return { type: "object", properties, required };
    }
    if (def.typeName === "ZodString") {
        const result = { type: "string" };
        if (def.description)
            result.description = def.description;
        return result;
    }
    if (def.typeName === "ZodNumber") {
        const result = { type: "number" };
        if (def.description)
            result.description = def.description;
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
//# sourceMappingURL=zod-to-schema.js.map