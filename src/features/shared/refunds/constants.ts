export const refundsKeys = {
	all: ["refunds"] as const,
	lists: (filters?: Record<string, unknown>) =>
		[...refundsKeys.all, "list", filters] as const,
	detail: (id: number) => [...refundsKeys.all, "detail", id] as const,
};
