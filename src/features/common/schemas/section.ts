import { z } from "zod";

export const sectionSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string(),
  order: z.number().min(1),
  isPublished: z.boolean(),
  isFree: z.boolean(),
});

export type ICreateSectionPayload = z.infer<typeof sectionSchema>;
export type IUpdateSectionPayload = Partial<ICreateSectionPayload>;
