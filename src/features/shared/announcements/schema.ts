import { z } from "zod";

export const announcementSchema = z.object({
	title: z.string().min(1, "Title is required"),
	content: z.string().min(1, "Content is required"),
	isPublished: z.boolean(),
	studentIds: z.array(z.string()).optional(),
	scope: z.string(),
});

export type ICreateAnnouncementPayload = {
	title: string;
	content: string;
	isPublished: boolean;
	studentIds?: string[];
	sectionId?: number;
	lessonId?: number;
	studentId?: string;
};
export type IUpdateAnnouncementPayload = Partial<ICreateAnnouncementPayload>;
