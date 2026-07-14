export const courseStudentsKeys = {
	all: ["course-students"] as const,
	list: (courseId: string, params?: Record<string, unknown>) =>
		[...courseStudentsKeys.all, courseId, params] as const,
};
