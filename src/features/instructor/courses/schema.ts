import { z } from "zod";

const coerceOptionalNumber = () =>
	z.coerce.number().min(0).nullable().optional();

export const courseSchema = z.object({
	title: z.string().min(1, "Title is required"),
	description: z.string(),
	thumbnail: z.string().nullable().optional(),
	isFree: z.boolean(),
	isPublished: z.boolean(),
	price: coerceOptionalNumber(),
	discountedPrice: coerceOptionalNumber(),
	categoryId: z.number().nullable().optional(),
	isFeatured: z.boolean().optional(),
	level: z.enum(["beginner", "intermediate", "advanced"]).optional(),
	promotionalVideo: z.string().nullable().optional(),
});

export type ICreateCoursePayload = z.infer<typeof courseSchema>;
export type IUpdateCoursePayload = Partial<ICreateCoursePayload>;
