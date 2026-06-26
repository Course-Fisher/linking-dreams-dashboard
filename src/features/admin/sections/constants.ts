export const sectionsKeys = {
	all: ["admin", "sections"] as const,
	lists: (courseId: string, params?: Record<string, unknown>) =>
		[...sectionsKeys.all, "list", courseId, params] as const,
};
