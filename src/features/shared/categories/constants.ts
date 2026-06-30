export const categoriesKeys = {
	all: ["categories"] as const,
	lists: () => [...categoriesKeys.all, "list"] as const,
	detail: (id: string) => [...categoriesKeys.all, "detail", id] as const,
};
