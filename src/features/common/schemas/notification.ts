import { z } from "zod";

export const notificationSchema = z.object({
  title: z.string().min(1, "Title is required"),
  message: z.string().min(1, "Message is required"),
  type: z.enum(["info", "warning", "success", "error"]),
  recipientType: z.enum(["all", "course", "student"]),
  courseId: z.string(),
  studentId: z.string(),
});

export type ICreateNotificationPayload = z.infer<typeof notificationSchema>;
export type IUpdateNotificationPayload = Partial<ICreateNotificationPayload>;
