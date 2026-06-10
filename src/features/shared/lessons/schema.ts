import { z } from "zod";

export const lessonSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string(),
  type: z.enum(["video", "article"]),
  content: z.string(),
  videoUrl: z.string(),
  isFreePreview: z.boolean(),
  isPublished: z.boolean(),
});

export type ICreateLessonPayload = z.infer<typeof lessonSchema>;
export type IUpdateLessonPayload = Partial<ICreateLessonPayload>;
