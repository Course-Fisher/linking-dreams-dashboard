export const transactionsKeys = {
	all: ["transactions"] as const,
	lists: (filters?: Record<string, unknown>) =>
		[...transactionsKeys.all, "list", filters] as const,
};
