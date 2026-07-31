import { z } from "zod";
import { REPORT_REASONS, THREAD_TYPES } from "./constants";

export const createThreadSchema = z.object({
	title: z.string().min(1, "Title is required").max(255, "Title is too long"),
	body: z.string().min(1, "Write something first"),
	type: z.enum(THREAD_TYPES),
	sectionId: z.string(),
});

export type ICreateThreadPayload = z.infer<typeof createThreadSchema>;

export const postSchema = z.object({
	body: z.string().min(1, "Write something first"),
});

export type IPostPayload = z.infer<typeof postSchema>;

export const reportSchema = z.object({
	reason: z.enum(REPORT_REASONS),
	details: z.string().max(1000, "Keep it under 1000 characters"),
});

export type IReportPayload = z.infer<typeof reportSchema>;
