export const organizationKeys = {
	all: ["instructor", "organization"] as const,
	current: () => [...organizationKeys.all, "current"] as const,
	members: () => [...organizationKeys.all, "members"] as const,
	roles: () => [...organizationKeys.all, "roles"] as const,
	invitations: () => [...organizationKeys.all, "invitations"] as const,
};
