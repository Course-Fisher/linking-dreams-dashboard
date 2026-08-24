const MODULE_PREFIX = "mod:";
const GROUP_PREFIX = "col:";

export type DndTarget =
	| { kind: "module"; id: string }
	| { kind: "group"; id: string };

export function toModuleDndId(moduleId: string) {
	return `${MODULE_PREFIX}${moduleId}`;
}

export function toGroupDndId(groupId: string) {
	return `${GROUP_PREFIX}${groupId}`;
}

export function isModuleDndId(value: string) {
	return value.startsWith(MODULE_PREFIX);
}

export function parseDndId(value: string): DndTarget | null {
	if (value.startsWith(MODULE_PREFIX)) {
		return { kind: "module", id: value.slice(MODULE_PREFIX.length) };
	}
	if (value.startsWith(GROUP_PREFIX)) {
		return { kind: "group", id: value.slice(GROUP_PREFIX.length) };
	}
	return null;
}
