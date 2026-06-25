export const categoriesKeys = {
	all: ["instructor", "categories"] as const,
	lists: (params?: Record<string, unknown>) =>
		[...categoriesKeys.all, "list", params] as const,
	detail: (id: string) => [...categoriesKeys.all, "detail", id] as const,
};
