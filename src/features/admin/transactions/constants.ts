export const transactionsKeys = {
	all: ["admin", "transactions"] as const,
	lists: (params?: Record<string, unknown>) =>
		[...transactionsKeys.all, "list", params] as const,
};
