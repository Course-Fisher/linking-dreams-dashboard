export const courseStudentsKeys = {
	all: ["course-students"] as const,
	list: (courseId: string) => [...courseStudentsKeys.all, courseId] as const,
};
