import * as z from "zod";

export const notificationSchema = z.object({
	userId: z.string().min(1, "User ID is required"),
	type: z.enum([
		"announcement",
		"review",
		"enrollment",
		"course_published",
		"course_unpublished",
		"course_completed",
		"transaction_initiated",
		"transaction_completed",
		"welcome",
		"instructor_application",
		"instructor_approved",
		"certificate_issued",
		"quiz_passed",
		"qa_question",
		"qa_answer",
	]),
	message: z.string().min(1, "Message is required"),
	relatedId: z.number().optional(),
});

export type ICreateNotificationPayload = z.infer<typeof notificationSchema>;
export type IUpdateNotificationPayload = Partial<ICreateNotificationPayload> & {
	isRead?: boolean;
};

export const NOTIFICATION_AUDIENCES = [
	"students",
	"course",
	"category",
	"instructor",
	"unenrolled",
	"all_students",
	"all_instructors",
] as const;

export interface IBroadcastNotificationPayload {
	type: ICreateNotificationPayload["type"];
	message: string;
	imageUrl?: string;
	audience: (typeof NOTIFICATION_AUDIENCES)[number];
	studentIds?: string[];
	courseId?: number;
	categoryId?: number;
	instructorId?: string;
}
