export const transactionsKeys = {
	all: ["transactions"] as const,
	lists: (params?: Record<string, unknown>) =>
		[...transactionsKeys.all, "list", params] as const,
	admin: (params?: Record<string, unknown>) =>
		[...transactionsKeys.all, "admin", params] as const,
	instructor: (params?: Record<string, unknown>) =>
		[...transactionsKeys.all, "instructor", params] as const,
};
