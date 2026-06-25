export const resourcesKeys = {
	all: ["instructor", "resources"] as const,
	lists: (courseId: string, params?: Record<string, unknown>) =>
		[...resourcesKeys.all, "list", courseId, params] as const,
	detail: (id: string) => [...resourcesKeys.all, "detail", id] as const,
};
