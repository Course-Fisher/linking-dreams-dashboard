import { queryOptions } from "@tanstack/react-query";
import { authClient } from "#/lib/auth-client";
import { organizationKeys } from "./constants";
import {
	fetchCurrentOrganization,
	fetchMembers,
	fetchRoleScopeDiagnostic,
	fetchRoles,
	fetchScopeCategoryOptions,
	fetchScopeCourseOptions,
	fetchScopeInstructorOptions,
} from "./services";

const SCOPE_PAGE_SIZE = 50;

export const getCurrentOrganizationOptions = (silent = false) =>
	queryOptions({
		queryKey: organizationKeys.current(),
		queryFn: () => fetchCurrentOrganization(silent),
		staleTime: 5 * 60 * 1000,
	});

export const getMembersOptions = () =>
	queryOptions({
		queryKey: organizationKeys.members(),
		queryFn: fetchMembers,
	});

export const getRolesOptions = () =>
	queryOptions({
		queryKey: organizationKeys.roles(),
		queryFn: fetchRoles,
	});

export const getRoleScopeDiagnosticOptions = (roleId: string) =>
	queryOptions({
		queryKey: organizationKeys.roleDiagnostic(roleId),
		queryFn: () => fetchRoleScopeDiagnostic(roleId),
		staleTime: 0,
	});

export const getUsersOptions = () =>
	queryOptions({
		queryKey: organizationKeys.users(),
		queryFn: async () => {
			const { data, error } = await authClient.admin.listUsers({
				query: { limit: 100, sortBy: "name", sortDirection: "asc" },
			});
			if (error) throw error;
			return data?.users ?? [];
		},
		staleTime: 5 * 60 * 1000,
	});

export const getScopeCategoryOptions = (search: string) =>
	queryOptions({
		queryKey: organizationKeys.scopeCategories(search),
		queryFn: () =>
			fetchScopeCategoryOptions({ search, limit: SCOPE_PAGE_SIZE }),
		placeholderData: (previous) => previous,
	});

export const getScopeInstructorOptions = (
	search: string,
	categoryIds: number[],
) =>
	queryOptions({
		queryKey: organizationKeys.scopeInstructors(search, categoryIds),
		queryFn: () =>
			fetchScopeInstructorOptions({
				search,
				categoryIds,
				limit: SCOPE_PAGE_SIZE,
			}),
		placeholderData: (previous) => previous,
	});

export const getScopeCourseOptions = (
	search: string,
	categoryIds: number[],
	instructorIds: string[],
) =>
	queryOptions({
		queryKey: organizationKeys.scopeCourses(search, categoryIds, instructorIds),
		queryFn: () =>
			fetchScopeCourseOptions({
				search,
				categoryIds,
				instructorIds,
				limit: SCOPE_PAGE_SIZE,
			}),
		placeholderData: (previous) => previous,
	});
