import { z } from "zod";

export const courseSchema = z.object({
	title: z.string().min(1, "Title is required"),
	description: z.string(),
	whatYouWillLearn: z.array(z.string()).optional(),
	requirements: z.array(z.string()).optional(),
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

export const RESOURCE_TYPES = [
	"text",
	"image",
	"video",
	"pdf",
	"link",
	"assignment",
] as const;

export const resourceSchema = z.object({
	title: z.string().min(1, "Title is required"),
	type: z.enum(RESOURCE_TYPES),
	url: z.string().optional(),
	description: z.string(),
	isFree: z.boolean(),
	metadata: z.record(z.string(), z.unknown()).optional(),
	files: z.array(z.object({ url: z.string() })).optional(),
	sectionId: z.number().optional(),
	studentId: z.string().optional(),
});

export type ICreateResourcePayload = z.infer<typeof resourceSchema>;
export type IUpdateResourcePayload = Partial<ICreateResourcePayload>;

export const announcementSchema = z.object({
	title: z.string().min(1, "Title is required"),
	content: z.string().min(1, "Content is required"),
	isPublished: z.boolean(),
	studentIds: z.array(z.string()).optional(),
	// Section picker value: a section id as a string, or the whole-course
	// sentinel. Converted to a number (or omitted) on submit.
	sectionId: z.string(),
});

// On the wire, `sectionId` is a number (or omitted for a course-wide
// announcement) — the string form value is converted on submit.
export type ICreateAnnouncementPayload = Omit<
	z.infer<typeof announcementSchema>,
	"sectionId"
> & {
	sectionId?: number;
};
export type IUpdateAnnouncementPayload = Partial<ICreateAnnouncementPayload>;
