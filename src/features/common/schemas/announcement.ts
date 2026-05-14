import { z } from "zod";

export const announcementSchema = z.object({
  title: z.string().min(1, "Title is required"),
  content: z.string().min(1, "Content is required"),
  courseId: z.number({ required_error: "Course is required" }),
  isPublished: z.boolean(),
});

export type ICreateAnnouncementPayload = z.infer<typeof announcementSchema>;
export type IUpdateAnnouncementPayload = Partial<ICreateAnnouncementPayload>;
