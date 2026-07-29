export { getCurrentOrganizationOptions } from "#/features/shared/organization/queries";

import { queryOptions } from "@tanstack/react-query";
import { authClient } from "#/lib/auth-client";
import { organizationKeys } from "./constants";
import { fetchMembers, fetchRoles } from "./services";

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
