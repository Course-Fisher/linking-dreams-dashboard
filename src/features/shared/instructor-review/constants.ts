export const instructorReviewKeys = {
	all: ["instructor-review"] as const,
	mine: () => [...instructorReviewKeys.all, "mine"] as const,
	thread: (profileId: string) =>
		[...instructorReviewKeys.all, "thread", profileId] as const,
};
