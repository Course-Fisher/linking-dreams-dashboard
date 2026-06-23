export const studentsKeys = {
	all: ["students"] as const,
	lists: (params?: Record<string, unknown>) =>
		[...studentsKeys.all, "list", params] as const,
	listsByCourse: (courseId: string, params?: Record<string, unknown>) =>
		[...studentsKeys.all, "list", courseId, params] as const,
	detail: (id: string) => [...studentsKeys.all, "detail", id] as const,
	activity: (id: string, params?: Record<string, unknown>) =>
		[...studentsKeys.all, "detail", id, "activity", params] as const,
	dashboardAdmin: (params?: Record<string, unknown>) =>
		[...studentsKeys.all, "dashboard", "admin", params] as const,
	dashboardInstructor: (params?: Record<string, unknown>) =>
		[...studentsKeys.all, "dashboard", "instructor", params] as const,
};
