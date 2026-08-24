export const categoriesKeys = {
	all: ["categories"] as const,
	lists: () => [...categoriesKeys.all, "list"] as const,
	manage: (persona: string, params?: Record<string, unknown>) =>
		[...categoriesKeys.all, "manage", persona, params] as const,
	detail: (id: string) => [...categoriesKeys.all, "detail", id] as const,
};
