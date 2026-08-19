import type { z } from "zod";

export function searchDefaults<TOutput>(schema: z.ZodType<TOutput>): TOutput {
	return schema.parse({});
}
