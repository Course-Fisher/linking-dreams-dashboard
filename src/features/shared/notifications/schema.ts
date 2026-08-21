import * as z from "zod";
import type { NotificationType } from "./types";

export const notificationSchema = z.object({
	userId: z.string().min(1, "User ID is required"),
	type: z.string().min(1, "Type is required"),
	message: z.string().min(1, "Message is required"),
	relatedId: z.number().optional(),
});

export type ICreateNotificationPayload = Omit<
	z.infer<typeof notificationSchema>,
	"type"
> & {
	type: NotificationType;
};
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
