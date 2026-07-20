export const moduleProgressKeys = {
	all: ["module-progress"] as const,
	summary: (moduleId: string) =>
		[...moduleProgressKeys.all, "summary", moduleId] as const,
	mine: (moduleId: string) =>
		[...moduleProgressKeys.all, "me", moduleId] as const,
};
