export const notificationsKeys = {
	all: ["instructor", "notifications"] as const,
	lists: (params?: Record<string, unknown>) =>
		[...notificationsKeys.all, "list", params] as const,
	unreadCount: () => [...notificationsKeys.all, "unread"] as const,
	detail: (id: string) => [...notificationsKeys.all, "detail", id] as const,
};
