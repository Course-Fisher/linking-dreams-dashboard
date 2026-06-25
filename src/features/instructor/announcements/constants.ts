export const announcementsKeys = {
	all: ["instructor", "announcements"] as const,
	lists: (params?: Record<string, unknown>) =>
		[...announcementsKeys.all, "list", params] as const,
	listsByCourse: (courseId: string, params?: Record<string, unknown>) =>
		[...announcementsKeys.all, "list", courseId, params] as const,
	detail: (id: string) => [...announcementsKeys.all, "detail", id] as const,
};
