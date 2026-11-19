export const organizationKeys = {
	all: ["organization"] as const,
	current: () => [...organizationKeys.all, "current"] as const,
	members: () => [...organizationKeys.all, "members"] as const,
	roles: () => [...organizationKeys.all, "roles"] as const,
	roleDiagnostic: (roleId: string) =>
		[...organizationKeys.roles(), "diagnostic", roleId] as const,
	users: () => [...organizationKeys.all, "users"] as const,
	scopeOptions: () => [...organizationKeys.all, "scope-options"] as const,
	scopeCategories: (search: string) =>
		[...organizationKeys.scopeOptions(), "categories", search] as const,
	scopeInstructors: (search: string, categoryIds: number[]) =>
		[
			...organizationKeys.scopeOptions(),
			"instructors",
			search,
			categoryIds,
		] as const,
	scopeCourses: (
		search: string,
		categoryIds: number[],
		instructorIds: string[],
	) =>
		[
			...organizationKeys.scopeOptions(),
			"courses",
			search,
			categoryIds,
			instructorIds,
		] as const,
};
