import { z } from "zod";

export const assignmentSchema = z.object({
	title: z.string().min(1, "Title is required"),
	description: z.string().optional(),
	dueAt: z.string().optional(),
	maxScore: z.coerce.number().min(0).optional(),
	isFree: z.boolean(),
	metadata: z.record(z.string(), z.unknown()).optional(),
	files: z.array(z.object({ url: z.string() })).optional(),
	studentIds: z.array(z.string()).optional(),
});

export type ICreateAssignmentPayload = z.infer<typeof assignmentSchema> & {
	lessonId: number;
};
export type IUpdateAssignmentPayload = Partial<
	z.infer<typeof assignmentSchema>
> & { lessonId?: number };
