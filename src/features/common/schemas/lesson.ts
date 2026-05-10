import { z } from "zod";

export const lessonSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string(),
  type: z.enum(["video", "text", "quiz"]),
  content: z.string(),
  videoUrl: z.string(),
  videoDuration: z.number().min(0),
  order: z.number().min(1),
  isFreePreview: z.boolean(),
  isPublished: z.boolean(),
});

export type ICreateLessonPayload = z.infer<typeof lessonSchema>;
export type IUpdateLessonPayload = Partial<ICreateLessonPayload>;
