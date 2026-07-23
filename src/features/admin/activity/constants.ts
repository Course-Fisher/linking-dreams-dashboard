export const activityKeys = {
	all: ["admin", "activity"] as const,
	lists: (params?: Record<string, unknown>) =>
		[...activityKeys.all, "list", params] as const,
	filters: () => [...activityKeys.all, "filters"] as const,
};

export const ACTION_VARIANT: Record<
	string,
	"success" | "info" | "warning" | "danger" | "neutral"
> = {
	create: "success",
	read: "neutral",
	update: "info",
	delete: "danger",
	manage: "warning",
};
