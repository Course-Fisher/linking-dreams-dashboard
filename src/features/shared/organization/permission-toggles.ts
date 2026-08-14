import type { MenuModule } from "./menus";
import { MENUS, actionsFor as sharedActionsFor } from "./menus";

export type PermissionValue = Record<string, string[]>;

export type ModuleState = "off" | "full" | "partial";

export function moduleState(
	value: PermissionValue,
	resource: string,
	actions: readonly string[],
): ModuleState {
	const granted = actions.filter((action) =>
		(value[resource] ?? []).includes(action),
	).length;
	if (granted === 0) return "off";
	return granted === actions.length ? "full" : "partial";
}

export function setModule(
	value: PermissionValue,
	resource: string,
	actions: readonly string[],
	on: boolean,
): PermissionValue {
	return { ...value, [resource]: on ? [...actions] : [] };
}

export function navActionFor(resource: string): string | undefined {
	const menu = MENUS.find(
		(entry) => entry.resource === resource && !!entry.url && !!entry.group,
	);
	return menu && (menu.navAction ?? "read");
}

export function setActions(
	value: PermissionValue,
	resource: string,
	actions: string[],
): PermissionValue {
	const nav = navActionFor(resource);
	const withNav =
		actions.length > 0 && nav === "read" && !actions.includes(nav)
			? [...actions, nav]
			: actions;
	return { ...value, [resource]: withNav };
}

export function missingNavAction(
	value: PermissionValue,
	resource: string,
): string | undefined {
	const nav = navActionFor(resource);
	if (!nav) return undefined;
	const granted = value[resource] ?? [];
	return granted.length > 0 && !granted.includes(nav) ? nav : undefined;
}

export function setAction(
	value: PermissionValue,
	resource: string,
	action: string,
	granted: boolean,
): PermissionValue {
	const current = value[resource] ?? [];
	return {
		...value,
		[resource]: granted
			? Array.from(new Set([...current, action]))
			: current.filter((a) => a !== action),
	};
}

export function groupState(
	value: PermissionValue,
	resources: string[],
	resourceActions?: Record<string, readonly string[]>,
): ModuleState {
	if (resources.length === 0) return "off";
	const states = resources.map((resource) =>
		moduleState(value, resource, sharedActionsFor(resource, resourceActions)),
	);
	if (states.every((state) => state === "off")) return "off";
	if (states.every((state) => state === "full")) return "full";
	return "partial";
}

export function setGroup(
	value: PermissionValue,
	resources: string[],
	on: boolean,
	resourceActions?: Record<string, readonly string[]>,
): PermissionValue {
	return {
		...value,
		...Object.fromEntries(
			resources.map((resource) => [
				resource,
				on ? [...sharedActionsFor(resource, resourceActions)] : [],
			]),
		),
	};
}

export function enabledCount(
	value: PermissionValue,
	resources: string[],
	resourceActions?: Record<string, readonly string[]>,
): number {
	return resources.filter(
		(resource) =>
			moduleState(
				value,
				resource,
				sharedActionsFor(resource, resourceActions),
			) !== "off",
	).length;
}

export type PreviewMenu = MenuModule & { url: string };

export function sidebarPreview(value: PermissionValue): PreviewMenu[] {
	return MENUS.filter((menu): menu is PreviewMenu => {
		if (!menu.url || !menu.titleKey || !menu.group) return false;
		if (!menu.resource) return false;
		const granted = value[menu.resource] ?? [];
		return granted.includes(menu.navAction ?? "read");
	});
}
