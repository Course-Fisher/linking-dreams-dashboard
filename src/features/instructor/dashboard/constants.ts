export const instructorDashboardKeys = {
	all: ["instructor", "dashboard"] as const,
	overview: () => [...instructorDashboardKeys.all, "overview"] as const,
	revenue: (params?: Record<string, unknown>) =>
		[...instructorDashboardKeys.all, "revenue", params] as const,
	enrollmentTrend: (params?: Record<string, unknown>) =>
		[...instructorDashboardKeys.all, "enrollmentTrend", params] as const,
	courses: (params?: Record<string, unknown>) =>
		[...instructorDashboardKeys.all, "courses", params] as const,
	students: (params?: Record<string, unknown>) =>
		[...instructorDashboardKeys.all, "students", params] as const,
	enrollments: (params?: Record<string, unknown>) =>
		[...instructorDashboardKeys.all, "enrollments", params] as const,
	transactions: (params?: Record<string, unknown>) =>
		[...instructorDashboardKeys.all, "transactions", params] as const,
	teachingToday: () =>
		[...instructorDashboardKeys.all, "teachingToday"] as const,
	actionItems: () => [...instructorDashboardKeys.all, "actionItems"] as const,
	classes: (params?: Record<string, unknown>) =>
		[...instructorDashboardKeys.all, "classes", params] as const,
};
