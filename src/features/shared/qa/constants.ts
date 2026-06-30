export const qaKeys = {
	all: ["qa"] as const,
	listByCourse: (courseId: string, params?: Record<string, unknown>) =>
		[...qaKeys.all, "list", courseId, params] as const,
	detail: (id: string) => [...qaKeys.all, "detail", id] as const,
};
