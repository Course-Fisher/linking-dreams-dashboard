export const moduleAssignmentsKeys = {
	all: ["module-assignments"] as const,
	moduleLists: (moduleId: string, params?: Record<string, unknown>) =>
		[...moduleAssignmentsKeys.all, "module-list", moduleId, params] as const,
	detail: (id: string) => [...moduleAssignmentsKeys.all, "detail", id] as const,
};

export const moduleAssignmentSubmissionsKeys = {
	all: ["module-assignment-submissions"] as const,
	byAssignment: (assignmentId: string) =>
		[
			...moduleAssignmentSubmissionsKeys.all,
			"by-assignment",
			assignmentId,
		] as const,
	mineByCourse: (courseId: string) =>
		[...moduleAssignmentSubmissionsKeys.all, "mine", courseId] as const,
};
