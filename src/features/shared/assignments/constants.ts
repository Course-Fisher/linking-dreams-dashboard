import type { Persona } from "#/lib/persona";

export const assignmentsKeys = {
	all: ["assignments"] as const,
	lessonLists: (
		persona: Persona,
		lessonId: string,
		params?: Record<string, unknown>,
	) =>
		[...assignmentsKeys.all, persona, "lesson-list", lessonId, params] as const,
	detail: (persona: Persona, id: string) =>
		[...assignmentsKeys.all, persona, "detail", id] as const,
};

export const assignmentSubmissionsKeys = {
	all: ["assignment-submissions"] as const,
	byAssignment: (persona: Persona, assignmentId: string) =>
		[
			...assignmentSubmissionsKeys.all,
			persona,
			"by-assignment",
			assignmentId,
		] as const,
};
