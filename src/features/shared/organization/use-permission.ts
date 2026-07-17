import { useQuery } from "@tanstack/react-query";
import { authClient } from "#/lib/auth-client";
import { getRolesOptions } from "./queries";

export function useResourcePermissions(resource: string): ReadonlySet<string> {
	const { data: activeMemberRole } = authClient.useActiveMemberRole();
	const { data: roles } = useQuery(getRolesOptions());

	const actions = new Set<string>();
	if (!activeMemberRole?.role || !roles) return actions;

	const roleNames = activeMemberRole.role.split(",").map((r) => r.trim());
	for (const role of roles) {
		if (!roleNames.includes(role.role)) continue;
		for (const action of role.permission?.[resource] ?? []) actions.add(action);
	}
	return actions;
}

export function useHasPermission(resource: string, action: string): boolean {
	return useResourcePermissions(resource).has(action);
}
