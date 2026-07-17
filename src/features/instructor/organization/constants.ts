export const organizationKeys = {
	all: ["instructor", "organization"] as const,
	current: () => [...organizationKeys.all, "current"] as const,
};
