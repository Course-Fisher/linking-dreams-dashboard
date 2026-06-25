export const wishlistsKeys = {
	all: ["instructor", "wishlists"] as const,
	lists: (params?: Record<string, unknown>) =>
		[...wishlistsKeys.all, "list", params] as const,
	listsByCourse: (courseId: string, params?: Record<string, unknown>) =>
		[...wishlistsKeys.all, "list", courseId, params] as const,
	detail: (id: string) => [...wishlistsKeys.all, "detail", id] as const,
};
