export const organizationKeys = {
	all: ["admin", "organization"] as const,
	current: () => [...organizationKeys.all, "current"] as const,
	members: () => [...organizationKeys.all, "members"] as const,
	roles: () => [...organizationKeys.all, "roles"] as const,
	users: () => [...organizationKeys.all, "users"] as const,
	invitations: () => [...organizationKeys.all, "invitations"] as const,
};
