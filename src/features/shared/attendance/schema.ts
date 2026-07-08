import { z } from "zod";

export const sessionSchema = z.object({
	title: z.string().min(1, "Title is required"),
	scheduledAt: z.string().min(1, "Date & time is required"),
	durationMinutes: z.number(),
	meetingUrl: z.string(),
	sectionId: z.string(),
});

export type ISessionFormValues = z.infer<typeof sessionSchema>;
export type ICreateSessionPayload = {
	title: string;
	scheduledAt: string;
	durationMinutes?: number;
	meetingUrl?: string;
	sectionId?: number;
};
export type IUpdateSessionPayload = Partial<ICreateSessionPayload>;
