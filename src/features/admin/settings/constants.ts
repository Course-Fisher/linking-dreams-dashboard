export const settingsKeys = {
	all: ["admin", "settings"] as const,
	get: () => [...settingsKeys.all, "detail"] as const,
};
