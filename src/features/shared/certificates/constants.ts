export const certificatesKeys = {
	all: ["certificates"] as const,
	listAll: () => [...certificatesKeys.all, "list", "all"] as const,
	listByCourse: (courseId: string) =>
		[...certificatesKeys.all, "list", "course", courseId] as const,
	template: (courseId: string) =>
		[...certificatesKeys.all, "template", courseId] as const,
	eligible: (courseId: string) =>
		[...certificatesKeys.all, "eligible", courseId] as const,
	verify: (uid: string) => [...certificatesKeys.all, "verify", uid] as const,
};
