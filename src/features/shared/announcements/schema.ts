import { z } from "zod";

export const announcementSchema = z.object({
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

export type ICreateAnnouncementPayload = {
	title: string;
	content: string;
	url?: string;
	isPublished: boolean;
	studentIds?: string[];
	lessonId: number;
};
export type IUpdateAnnouncementPayload = Partial<ICreateAnnouncementPayload>;
