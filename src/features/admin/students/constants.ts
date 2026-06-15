export const adminStudentsKeys = {
	all: ["admin", "students"] as const,
	lists: (params?: Record<string, unknown>) =>
		[...adminStudentsKeys.all, "list", params] as const,
	dashboard: () => [...adminStudentsKeys.all, "dashboard"] as const,
	dashboardList: (params?: Record<string, unknown>) =>
		[...adminStudentsKeys.dashboard(), "list", params] as const,
	detail: (id: string) => [...adminStudentsKeys.all, "detail", id] as const,
};
