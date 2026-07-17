import { z } from "zod";

/**
 * Canonical announcement schema, shared by the admin and instructor course
 * slices (which re-export it). The shared announcement form validates against
 * this.
 */
export const announcementSchema = z.object({
	title: z.string().min(1, "Title is required"),
	content: z.string().min(1, "Content is required"),
	isPublished: z.boolean(),
	// One or more specific students to target — this is BOTH the visibility and
	// the notify audience (scope becomes "student"). Omit/empty for all enrolled.
	studentIds: z.array(z.string()).optional(),
	// Scope picker value: the whole-course sentinel, the specific-students
	// sentinel, or a `section:<id>` / `lesson:<id>` prefixed value. Converted via
	// toScopePayload() into sectionId/lessonId on submit.
	scope: z.string(),
});

// On the wire, `sectionId`/`lessonId` are numbers and `studentIds` targets one
// or more specific students (both visibility and notify). `studentId` is the
// legacy single-student form, still accepted by the backend.
export type ICreateAnnouncementPayload = {
	title: string;
	content: string;
	isPublished: boolean;
	studentIds?: string[];
	sectionId?: number;
	lessonId?: number;
	studentId?: string;
};
export type IUpdateAnnouncementPayload = Partial<ICreateAnnouncementPayload>;
