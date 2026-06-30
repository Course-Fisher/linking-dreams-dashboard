export const quizzesKeys = {
	all: ["quizzes"] as const,
	listByCourse: (courseId: string) =>
		[...quizzesKeys.all, "list", courseId] as const,
	detail: (id: string) => [...quizzesKeys.all, "detail", id] as const,
};
