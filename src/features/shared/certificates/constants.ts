export const certificatesKeys = {
	all: ["certificates"] as const,
	listAll: () => [...certificatesKeys.all, "list", "all"] as const,
	listByCourse: (courseId: string) =>
		[...certificatesKeys.all, "list", "course", courseId] as const,
	listByCoursePaginated: (courseId: string, params?: Record<string, unknown>) =>
		[
			...certificatesKeys.all,
			"list",
			"course",
			courseId,
			"page",
			params,
		] as const,
	template: (courseId: string) =>
		[...certificatesKeys.all, "template", courseId] as const,
	eligible: (courseId: string) =>
		[...certificatesKeys.all, "eligible", courseId] as const,
	verify: (uid: string) => [...certificatesKeys.all, "verify", uid] as const,
};
