import { z } from "zod";

export const sessionSchema = z.object({
	title: z.string().min(1, "Title is required"),
	scheduledAt: z.string().min(1, "Date & time is required"),
	durationMinutes: z.number(),
	meetingUrl: z.string(),
	// Section picker value: a section id as a string, or the "whole course"
	// sentinel. Converted to a number (or omitted) on submit.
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
