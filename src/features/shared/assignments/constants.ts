export const assignmentsKeys = {
	all: ["assignments"] as const,
	lessonLists: (lessonId: string, params?: Record<string, unknown>) =>
		[...assignmentsKeys.all, "lesson-list", lessonId, params] as const,
	detail: (id: string) => [...assignmentsKeys.all, "detail", id] as const,
};

export const assignmentSubmissionsKeys = {
	all: ["assignment-submissions"] as const,
	byAssignment: (assignmentId: string) =>
		[...assignmentSubmissionsKeys.all, "by-assignment", assignmentId] as const,
};
