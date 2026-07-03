export const courseReviewKeys = {
	all: ["course-review"] as const,
	thread: (courseId: string) =>
		[...courseReviewKeys.all, "thread", courseId] as const,
};
