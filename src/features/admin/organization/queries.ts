import { queryOptions } from "@tanstack/react-query";
import { authClient } from "#/lib/auth-client";
import { organizationKeys } from "./constants";
import {
	fetchCurrentOrganization,
	fetchInvitations,
	fetchMembers,
	fetchRoles,
} from "./services";

export const getCurrentOrganizationOptions = () =>
	queryOptions({
		queryKey: organizationKeys.current(),
		queryFn: fetchCurrentOrganization,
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

export const getInvitationsOptions = () =>
	queryOptions({
		queryKey: organizationKeys.invitations(),
		queryFn: fetchInvitations,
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
