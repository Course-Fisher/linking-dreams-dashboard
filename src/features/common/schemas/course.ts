import { z } from "zod";

export const courseSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string(),
  price: z.number().min(0),
  discountedPrice: z.number().min(0),
  isPublished: z.boolean(),
});

export type ICreateCoursePayload = z.infer<typeof courseSchema>;
export type IUpdateCoursePayload = Partial<ICreateCoursePayload>;
