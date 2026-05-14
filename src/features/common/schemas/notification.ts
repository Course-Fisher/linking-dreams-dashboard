import * as z from "zod";

export const notificationSchema = z.object({
	userId: z.string().min(1, "User ID is required"),
	type: z.enum([
		"announcement",
		"review",
		"enrollment",
		"course_published",
		"transaction_initiated",
		"transaction_completed",
	]),
	message: z.string().min(1, "Message is required"),
	relatedId: z.number().optional(),
});

export type ICreateNotificationPayload = z.infer<typeof notificationSchema>;
export type IUpdateNotificationPayload = Partial<ICreateNotificationPayload>;
