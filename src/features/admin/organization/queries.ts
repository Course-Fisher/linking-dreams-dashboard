// dashboard/src/features/admin/organization/queries.ts
import { queryOptions } from "@tanstack/react-query";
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
