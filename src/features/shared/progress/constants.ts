export const progressKeys = {
	all: ["progress"] as const,
	overview: (courseId: string) =>
		[...progressKeys.all, "overview", courseId] as const,
};
