export const sectionsKeys = {
	all: ["instructor", "sections"] as const,
	lists: (courseId: string, params?: Record<string, unknown>) =>
		[...sectionsKeys.all, "list", courseId, params] as const,
};
