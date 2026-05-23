import { z } from "zod";

export const courseSchema = z.object({
	title: z.string().min(1, "Title is required"),
	description: z.string(),
	price: z.coerce.number().min(0),
	discountedPrice: z.coerce.number().min(0),
	isPublished: z.boolean(),
	isFree: z.boolean(),
	categoryId: z.number().optional(),
	level: z.enum(["beginner", "intermediate", "advanced"]),
	isFeatured: z.boolean(),
	// resources: z.array(z.string()).optional(),
	promotionalVideo: z.string().optional(),
	thumbnail: z.string().optional(),
});

export type ICreateCoursePayload = z.infer<typeof courseSchema>;
export type IUpdateCoursePayload = Partial<ICreateCoursePayload>;
