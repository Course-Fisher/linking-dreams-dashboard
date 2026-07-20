export const moduleAnnouncementsKeys = {
	all: ["module-announcements"] as const,
	moduleLists: (moduleId: string, params?: Record<string, unknown>) =>
		[...moduleAnnouncementsKeys.all, "module-list", moduleId, params] as const,
	detail: (id: string) =>
		[...moduleAnnouncementsKeys.all, "detail", id] as const,
};
