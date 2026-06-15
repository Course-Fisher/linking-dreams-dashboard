export const bannersKeys = {
	all: ["banners"] as const,
	lists: (filters?: Record<string, unknown>) =>
		[...bannersKeys.all, "list", filters] as const,
	detail: (id: number) => [...bannersKeys.all, "detail", id] as const,
};
