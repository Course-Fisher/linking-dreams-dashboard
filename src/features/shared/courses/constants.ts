export const courseStudentsKeys = {
	all: ["course-students"] as const,
	list: (courseId: string, params?: Record<string, unknown>) =>
		[...courseStudentsKeys.all, courseId, params] as const,
};

export const courseReviewsKeys = {
	all: ["course-reviews"] as const,
	list: (courseId: string, params?: Record<string, unknown>) =>
		[...courseReviewsKeys.all, courseId, params] as const,
};
