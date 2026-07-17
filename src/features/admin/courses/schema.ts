import { z } from "zod";

export const courseSchema = z.object({
	title: z.string().min(1, "Title is required"),
	subtitle: z.string().nullable().optional(),
	description: z.string(),
	whatYouWillLearn: z.string().optional(),
	requirements: z.string().optional(),
	price: z.coerce.number().min(0),
	discountedPrice: z.coerce.number().min(0),
	isPublished: z.boolean(),
	isFree: z.boolean(),
	categoryId: z.number().optional(),
	level: z.enum(["beginner", "intermediate", "advanced"]),
	type: z.enum(["online", "offline", "private"]),
	isFeatured: z.boolean(),
	promotionalVideo: z.string().optional(),
	thumbnail: z.string().optional(),
	language: z.string().optional(),
	captions: z.array(z.string()).optional(),
	discountEndsAt: z.string().nullable().optional(),
	hasCertificate: z.boolean().optional(),
});

export type ICreateCoursePayload = z.infer<typeof courseSchema>;
export type IUpdateCoursePayload = Partial<ICreateCoursePayload>;

export const sectionSchema = z.object({
	title: z.string().min(1, "Title is required"),
	description: z.string(),
	isPublished: z.boolean(),
});

export type ICreateSectionPayload = z.infer<typeof sectionSchema>;
export type IUpdateSectionPayload = Partial<ICreateSectionPayload>;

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

export {
	announcementSchema,
	type ICreateAnnouncementPayload,
	type IUpdateAnnouncementPayload,
} from "#/features/shared/announcements/schema";
// Resource + announcement schemas live in the shared slice so both role slices
// (and the shared forms) share one contract. Re-exported here for callers.
export {
	type ICreateResourcePayload,
	type IUpdateResourcePayload,
	RESOURCE_TYPES,
	resourceSchema,
} from "#/features/shared/courses/schema";
