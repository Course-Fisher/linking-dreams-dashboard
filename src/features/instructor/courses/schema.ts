import { z } from "zod";
import { COURSE_TYPES } from "#/features/shared/courses/constants";

const coerceOptionalNumber = () =>
	z.coerce.number().min(0).nullable().optional();

export const courseSchema = z.object({
	title: z.string().min(1, "Title is required"),
	subtitle: z.string().nullable().optional(),
	description: z.string(),
	whatYouWillLearn: z.string().optional(),
	requirements: z.string().optional(),
	thumbnail: z.string().nullable().optional(),
	isFree: z.boolean(),
	isPublished: z.boolean(),
	price: coerceOptionalNumber(),
	discountedPrice: coerceOptionalNumber(),
	categoryId: z.number().nullable().optional(),
	isFeatured: z.boolean().optional(),
	level: z.enum(["beginner", "intermediate", "advanced"]).optional(),
	type: z.enum(COURSE_TYPES).optional(),
	promotionalVideo: z.string().nullable().optional(),
	language: z.string().optional(),
	captions: z.array(z.string()).optional(),
	discountStartsAt: z.string().nullable().optional(),
	discountEndsAt: z.string().nullable().optional(),
	hasCertificate: z.boolean().optional(),
	startTime: z.string().nullable().optional(),
	endTime: z.string().nullable().optional(),
	startHour: z.string().nullable().optional(),
	endHour: z.string().nullable().optional(),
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
export {
	assignmentSchema,
	type ICreateAssignmentPayload,
	type IUpdateAssignmentPayload,
} from "#/features/shared/assignments/schema";
export {
	type ICreateResourcePayload,
	type IUpdateResourcePayload,
	RESOURCE_TYPES,
	resourceSchema,
} from "#/features/shared/resources/schema";
