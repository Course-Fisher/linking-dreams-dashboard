export const ENROLLMENT_STATUS_ITEMS = [
	{ value: "all", label: "All Status" },
	{ value: "active", label: "Active" },
	{ value: "completed", label: "Completed" },
	{ value: "cancelled", label: "Cancelled" },
	{ value: "refunded", label: "Refunded" },
];

export const ENROLLMENT_TRIAL_ITEMS = [
	{ value: "all", label: "All students" },
	{ value: "exclude", label: "Hide free trial" },
	{ value: "only", label: "Free trial only" },
];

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
