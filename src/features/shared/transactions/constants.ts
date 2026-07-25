export const transactionsKeys = {
	all: ["transactions"] as const,
	lists: (filters?: Record<string, unknown>) =>
		[...transactionsKeys.all, "list", filters] as const,
	detail: (id: string) => [...transactionsKeys.all, "detail", id] as const,
};
