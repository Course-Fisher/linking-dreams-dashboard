import { z } from "zod";

export const moduleAssignmentSchema = z.object({
	title: z.string().min(1, "Title is required"),
	description: z.string().optional(),
	dueAt: z.string().optional(),
	maxScore: z.coerce.number().min(0).optional(),
	metadata: z.record(z.string(), z.unknown()).optional(),
	files: z.array(z.object({ url: z.string() })).optional(),
	studentIds: z.array(z.string()).optional(),
});

export type ICreateModuleAssignmentPayload = z.infer<
	typeof moduleAssignmentSchema
> & {
	moduleId: number;
};
export type IUpdateModuleAssignmentPayload = Partial<
	z.infer<typeof moduleAssignmentSchema>
> & { moduleId?: number };
