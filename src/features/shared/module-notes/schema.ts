import { z } from "zod";

export const moduleNoteSchema = z.object({
	title: z.string().min(1, "Title is required"),
	content: z.string().min(1, "Content is required"),
	isPublished: z.boolean(),
	studentIds: z.array(z.string()).optional(),
	scope: z.string(),
});

export type ICreateModuleNotePayload = {
	title: string;
	content: string;
	isPublished: boolean;
	studentIds?: string[];
	moduleId: string;
};
export type IUpdateModuleNotePayload = Partial<ICreateModuleNotePayload>;
