export const reviewsKeys = {
	all: ["instructor", "reviews"] as const,
	lists: (params?: Record<string, unknown>) =>
		[...reviewsKeys.all, "list", params] as const,
	listsByCourse: (courseId: string, params?: Record<string, unknown>) =>
		[...reviewsKeys.all, "list", courseId, params] as const,
	detail: (id: string) => [...reviewsKeys.all, "detail", id] as const,
};
