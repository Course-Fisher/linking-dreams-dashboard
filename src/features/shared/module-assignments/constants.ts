import type { Persona } from "#/lib/persona";

export const moduleAssignmentsKeys = {
	all: ["module-assignments"] as const,
	moduleLists: (moduleId: string, params?: Record<string, unknown>) =>
		[...moduleAssignmentsKeys.all, "module-list", moduleId, params] as const,
	detail: (id: string) => [...moduleAssignmentsKeys.all, "detail", id] as const,
};

export const moduleAssignmentSubmissionsKeys = {
	all: ["module-assignment-submissions"] as const,
	byAssignment: (persona: Persona, assignmentId: string) =>
		[
			...moduleAssignmentSubmissionsKeys.all,
			persona,
			"by-assignment",
			assignmentId,
		] as const,
	mineByCourse: (courseId: string) =>
		[...moduleAssignmentSubmissionsKeys.all, "mine", courseId] as const,
};
