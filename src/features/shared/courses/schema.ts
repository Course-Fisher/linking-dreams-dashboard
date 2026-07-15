import { z } from "zod";

export const RESOURCE_TYPES = [
	"text",
	"image",
	"video",
	"pdf",
	"link",
	"assignment",
] as const;

export const resourceSchema = z.object({
	title: z.string().min(1, "Title is required"),
	type: z.enum(RESOURCE_TYPES),
	url: z.string().optional(),
	description: z.string(),
	isFree: z.boolean(),
	metadata: z.record(z.string(), z.unknown()).optional(),
	files: z.array(z.object({ url: z.string() })).optional(),
	sectionId: z.number().optional(),
	lessonId: z.number().optional(),
	studentId: z.string().optional(),
	studentIds: z.array(z.string()).optional(),
});

export type ICreateResourcePayload = z.infer<typeof resourceSchema>;
export type IUpdateResourcePayload = Partial<ICreateResourcePayload>;
