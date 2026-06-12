export const enrollmentsKeys = {
	all: ["enrollments"] as const,
	lists: (params?: Record<string, unknown>) =>
		[...enrollmentsKeys.all, "list", params] as const,
	listsByCourse: (courseId: string, params?: Record<string, unknown>) =>
		[...enrollmentsKeys.all, "list", courseId, params] as const,
	my: () => [...enrollmentsKeys.all, "my"] as const,
	dashboardAdmin: (params?: Record<string, unknown>) =>
		[...enrollmentsKeys.all, "dashboard", "admin", params] as const,
	dashboardInstructor: (params?: Record<string, unknown>) =>
		[...enrollmentsKeys.all, "dashboard", "instructor", params] as const,
};
