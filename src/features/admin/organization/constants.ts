// dashboard/src/features/admin/organization/constants.ts
export const organizationKeys = {
	all: ["organization"] as const,
	members: () => [...organizationKeys.all, "members"] as const,
	roles: () => [...organizationKeys.all, "roles"] as const,
};
