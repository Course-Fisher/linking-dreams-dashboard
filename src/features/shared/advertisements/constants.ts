export const advertisementsKeys = {
	all: ["advertisements"] as const,
	lists: (filters?: Record<string, unknown>) =>
		[...advertisementsKeys.all, "list", filters] as const,
	detail: (id: number) => [...advertisementsKeys.all, "detail", id] as const,
};
