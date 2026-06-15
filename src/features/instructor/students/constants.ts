export const instructorStudentsKeys = {
	all: ["instructor", "students"] as const,
	lists: (params?: Record<string, unknown>) =>
		[...instructorStudentsKeys.all, "list", params] as const,
	dashboard: () => [...instructorStudentsKeys.all, "dashboard"] as const,
	dashboardList: (params?: Record<string, unknown>) =>
		[...instructorStudentsKeys.dashboard(), "list", params] as const,
	wishlists: (params?: Record<string, unknown>) =>
		[...instructorStudentsKeys.all, "wishlists", params] as const,
};
