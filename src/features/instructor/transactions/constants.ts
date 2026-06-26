export const transactionsKeys = {
	all: ["instructor", "transactions"] as const,
	lists: (params?: Record<string, unknown>) =>
		[...transactionsKeys.all, "list", params] as const,
};
