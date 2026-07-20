export const moduleNotesKeys = {
	all: ["module-notes"] as const,
	moduleLists: (moduleId: string, params?: Record<string, unknown>) =>
		[...moduleNotesKeys.all, "module-list", moduleId, params] as const,
	detail: (id: string) => [...moduleNotesKeys.all, "detail", id] as const,
};
