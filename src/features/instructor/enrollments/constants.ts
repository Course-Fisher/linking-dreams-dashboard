export const enrollmentsKeys = {
	all: ["instructor", "enrollments"] as const,
	lists: (params?: Record<string, unknown>) =>
		[...enrollmentsKeys.all, "list", params] as const,
	listsByCourse: (courseId: string, params?: Record<string, unknown>) =>
		[...enrollmentsKeys.all, "list", courseId, params] as const,
	dashboard: (params?: Record<string, unknown>) =>
		[...enrollmentsKeys.all, "dashboard", params] as const,
	detail: (id: string) => [...enrollmentsKeys.all, "detail", id] as const,
};

export const transactionsKeys = {
	all: ["instructor", "transactions"] as const,
	lists: (params?: Record<string, unknown>) =>
		[...transactionsKeys.all, "list", params] as const,
};
