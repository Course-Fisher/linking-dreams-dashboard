export const moduleQueriesKeys = {
	all: ["module-queries"] as const,
	moduleLists: (moduleId: string, params?: Record<string, unknown>) =>
		[...moduleQueriesKeys.all, "module-list", moduleId, params] as const,
	mine: (moduleId: string) =>
		[...moduleQueriesKeys.all, "mine", moduleId] as const,
	detail: (id: string) => [...moduleQueriesKeys.all, "detail", id] as const,
};
