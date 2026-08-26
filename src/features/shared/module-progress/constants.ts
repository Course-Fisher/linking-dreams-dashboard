import type { Persona } from "#/lib/persona";

export const moduleProgressKeys = {
	all: ["module-progress"] as const,
	summary: (persona: Persona, moduleId: string) =>
		[...moduleProgressKeys.all, persona, "summary", moduleId] as const,
	mine: (moduleId: string) =>
		[...moduleProgressKeys.all, "me", moduleId] as const,
};
