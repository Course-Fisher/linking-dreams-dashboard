import { z } from "zod";

export const courseSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string(),
  price: z.coerce.number().min(0),
  discountedPrice: z.coerce.number().min(0),
  isPublished: z.boolean().default(false),
  isFree: z.boolean().default(false),
  categoryId: z.number().optional(),
  level: z.enum(["beginner", "intermediate", "advanced"]).optional().default("beginner"),
  isFeatured: z.boolean().optional().default(false),
  resources: z.array(z.string()).optional().default([]),
  promotionalVideo: z.string().optional(),
  thumbnail: z.string().optional(),
});

export type ICreateCoursePayload = z.infer<typeof courseSchema>;
export type IUpdateCoursePayload = Partial<ICreateCoursePayload>;
