import { z } from "zod";
import { RESOURCE_TYPES } from "#/features/shared/resources/schema";

export { RESOURCE_TYPES };

export const moduleResourceSchema = z.object({
	title: z.string().min(1, "Title is required"),
	type: z.enum(RESOURCE_TYPES),
	url: z.string().optional(),
	description: z.string().optional(),
	isFree: z.boolean(),
	metadata: z.record(z.string(), z.unknown()).optional(),
	files: z.array(z.object({ url: z.string() })).optional(),
	studentIds: z.array(z.string()).optional(),
});

export type ICreateModuleResourcePayload = z.infer<
	typeof moduleResourceSchema
> & {
	moduleId: string;
};
export type IUpdateModuleResourcePayload = Partial<
	z.infer<typeof moduleResourceSchema>
> & { moduleId?: string };
