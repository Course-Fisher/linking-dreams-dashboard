import { useCurrentAccess } from "./current-access-context";

export type PermissionCheck = (resource: string, action: string) => boolean;

export type Permissions = {
	can: PermissionCheck;
	isReady: boolean;
};

export function usePermissions(): Permissions {
	const { data: organization, isSuccess } = useCurrentAccess();

	const granted = organization?.permissions;

	return {
		can: (resource, action) => !!granted?.[resource]?.includes(action),
		isReady: isSuccess,
	};
}

export function useHasPermission(resource: string, action: string): boolean {
	return usePermissions().can(resource, action);
}

export function useOwnScope() {
	const { data: organization, isSuccess } = useCurrentAccess();

	return {
		scope: organization?.scope ?? null,
		isScoped: !!organization?.scope,
		isReady: isSuccess,
	};
}
