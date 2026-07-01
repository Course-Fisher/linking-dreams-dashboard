export const attendanceKeys = {
	all: ["attendance"] as const,
	listByCourse: (courseId: string, params?: Record<string, unknown>) =>
		[...attendanceKeys.all, "sessions", courseId, params] as const,
	roster: (sessionId: string) =>
		[...attendanceKeys.all, "roster", sessionId] as const,
	mine: (courseId: string) => [...attendanceKeys.all, "me", courseId] as const,
};
