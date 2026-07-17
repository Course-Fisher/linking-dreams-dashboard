export const categoriesKeys = {
	all: ["categories"] as const,
	lists: () => [...categoriesKeys.all, "list"] as const,
	manage: (params?: Record<string, unknown>) =>
		[...categoriesKeys.all, "manage", params] as const,
	detail: (id: string) => [...categoriesKeys.all, "detail", id] as const,
};
