export const categoriesKeys = {
	all: ["admin", "categories"] as const,
	lists: (params?: Record<string, unknown>) =>
		[...categoriesKeys.all, "list", params] as const,
	detail: (id: string) => [...categoriesKeys.all, "detail", id] as const,
};
