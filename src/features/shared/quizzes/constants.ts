export const quizzesKeys = {
	all: ["quizzes"] as const,
	listByCourse: (courseId: string, params?: Record<string, unknown>) =>
		[...quizzesKeys.all, "list", courseId, params] as const,
	detail: (id: string) => [...quizzesKeys.all, "detail", id] as const,
};
