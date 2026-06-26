export const coursesKeys = {
	all: ["instructor", "courses"] as const,
	lists: (params?: Record<string, unknown>) =>
		[...coursesKeys.all, "list", params] as const,
	dashboard: (params?: Record<string, unknown>) =>
		[...coursesKeys.all, "dashboard", params] as const,
	detail: (id: string) => [...coursesKeys.all, "detail", id] as const,
};
