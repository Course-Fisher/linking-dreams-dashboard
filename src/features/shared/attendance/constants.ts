export const attendanceKeys = {
	all: ["attendance"] as const,
	listByCourse: (courseId: string, params?: Record<string, unknown>) =>
		[...attendanceKeys.all, "sessions", courseId, params] as const,
	roster: (sessionId: string) =>
		[...attendanceKeys.all, "roster", sessionId] as const,
	mine: (courseId: string) => [...attendanceKeys.all, "me", courseId] as const,
	courseSummary: (courseId: string) =>
		[...attendanceKeys.all, "course-summary", courseId] as const,
	studentSummary: (studentId: string, courseId: string) =>
		[...attendanceKeys.all, "student-summary", studentId, courseId] as const,
};
