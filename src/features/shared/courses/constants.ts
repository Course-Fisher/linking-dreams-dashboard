/** Query-key factory for the shared course-students list (optionally
 * section-narrowed via `params.sectionId`). */
export const courseStudentsKeys = {
	all: ["course-students"] as const,
	list: (courseId: string, params?: Record<string, unknown>) =>
		[...courseStudentsKeys.all, courseId, params] as const,
};
