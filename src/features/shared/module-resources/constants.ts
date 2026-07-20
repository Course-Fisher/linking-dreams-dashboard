export const moduleResourcesKeys = {
	all: ["module-resources"] as const,
	moduleLists: (moduleId: string, params?: Record<string, unknown>) =>
		[...moduleResourcesKeys.all, "module-list", moduleId, params] as const,
	detail: (id: string) => [...moduleResourcesKeys.all, "detail", id] as const,
};
