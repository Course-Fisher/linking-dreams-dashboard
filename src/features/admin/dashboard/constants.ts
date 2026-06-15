export const adminDashboardKeys = {
	all: ["admin", "dashboard"] as const,
	overview: () => [...adminDashboardKeys.all, "overview"] as const,
	revenue: (params?: Record<string, unknown>) =>
		[...adminDashboardKeys.all, "revenue", params] as const,
	courses: (params?: Record<string, unknown>) =>
		[...adminDashboardKeys.all, "courses", params] as const,
	students: (params?: Record<string, unknown>) =>
		[...adminDashboardKeys.all, "students", params] as const,
	enrollments: (params?: Record<string, unknown>) =>
		[...adminDashboardKeys.all, "enrollments", params] as const,
	transactions: (params?: Record<string, unknown>) =>
		[...adminDashboardKeys.all, "transactions", params] as const,
};
