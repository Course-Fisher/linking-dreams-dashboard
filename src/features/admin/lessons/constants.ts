export const lessonsKeys = {
	all: ["admin", "lessons"] as const,
	lists: (sectionId: string, params?: Record<string, unknown>) =>
		[...lessonsKeys.all, "list", sectionId, params] as const,
	detail: (id: string) => [...lessonsKeys.all, "detail", id] as const,
};
