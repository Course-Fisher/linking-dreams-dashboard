import type { Persona } from "#/lib/persona";

export const moduleQueriesKeys = {
	all: ["module-queries"] as const,
	moduleLists: (
		persona: Persona,
		moduleId: string,
		params?: Record<string, unknown>,
	) =>
		[
			...moduleQueriesKeys.all,
			persona,
			"module-list",
			moduleId,
			params,
		] as const,
	mine: (moduleId: string) =>
		[...moduleQueriesKeys.all, "mine", moduleId] as const,
	detail: (id: string) => [...moduleQueriesKeys.all, "detail", id] as const,
};
