import type { Persona } from "#/lib/persona";

export const attendanceKeys = {
	all: ["attendance"] as const,
	listByCourse: (courseId: string, params?: Record<string, unknown>) =>
		[...attendanceKeys.all, "sessions", courseId, params] as const,
	roster: (sessionId: string) =>
		[...attendanceKeys.all, "roster", sessionId] as const,
	mine: (courseId: string) => [...attendanceKeys.all, "me", courseId] as const,
	courseSummary: (persona: Persona, courseId: string) =>
		[...attendanceKeys.all, persona, "course-summary", courseId] as const,
	studentSummary: (persona: Persona, studentId: string, courseId: string) =>
		[
			...attendanceKeys.all,
			persona,
			"student-summary",
			studentId,
			courseId,
		] as const,
};
