import type { Persona } from "#/lib/persona";

export const moduleAttendanceKeys = {
	all: ["module-attendance"] as const,
	roster: (persona: Persona, moduleId: string) =>
		[...moduleAttendanceKeys.all, persona, "roster", moduleId] as const,
	mine: (moduleId: string) =>
		[...moduleAttendanceKeys.all, "me", moduleId] as const,
};
