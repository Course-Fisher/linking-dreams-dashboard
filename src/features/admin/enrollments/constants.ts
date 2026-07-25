export const enrollmentsKeys = {
	all: ["admin", "enrollments"] as const,
	lists: (params?: Record<string, unknown>) =>
		[...enrollmentsKeys.all, "list", params] as const,
	listsByCourse: (courseId: string, params?: Record<string, unknown>) =>
		[...enrollmentsKeys.all, "list", courseId, params] as const,
	dashboard: (params?: Record<string, unknown>) =>
		[...enrollmentsKeys.all, "dashboard", params] as const,
	timeline: (id: string) => [...enrollmentsKeys.all, "timeline", id] as const,
	detail: (id: string) => [...enrollmentsKeys.all, "detail", id] as const,
};

export const transactionsKeys = {
	all: ["admin", "transactions"] as const,
	lists: (params?: Record<string, unknown>) =>
		[...transactionsKeys.all, "list", params] as const,
};
