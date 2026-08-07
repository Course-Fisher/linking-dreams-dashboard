import { z } from "zod";

export const moduleAnnouncementSchema = z.object({
	title: z.string().min(1, "Title is required"),
	content: z.string().min(1, "Content is required"),
	url: z
		.string()
		.trim()
		.refine((v) => v === "" || /^https?:\/\/\S+$/.test(v), {
			message: "Enter a valid URL starting with http:// or https://",
		}),
	isPublished: z.boolean(),
	studentIds: z.array(z.string()).optional(),
	scope: z.string(),
});

export type ICreateModuleAnnouncementPayload = {
	title: string;
	content: string;
	url?: string;
	isPublished: boolean;
	studentIds?: string[];
	moduleId: string;
	files?: { url: string; name?: string }[];
};
export type IUpdateModuleAnnouncementPayload =
	Partial<ICreateModuleAnnouncementPayload>;
