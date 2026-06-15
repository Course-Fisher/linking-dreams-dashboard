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

export const sendNotificationSchema = z.object({
	title: z.string().min(1, "Title is required"),
	message: z.string().min(1, "Message is required"),
	type: z.enum(["info", "success", "warning", "error"]),
	recipientType: z.enum(["all", "course", "student"]),
	courseId: z.string(),
	studentId: z.string(),
});

export type ICreateNotificationPayload = z.infer<typeof notificationSchema>;
export type ISendNotificationPayload = z.infer<typeof sendNotificationSchema>;
export type IUpdateNotificationPayload = Partial<ICreateNotificationPayload> & {
	isRead?: boolean;
};
