import { AD_PLACEMENTS, AD_SCREENS, AD_TYPES } from "./schema";

export const advertisementsKeys = {
	all: ["advertisements"] as const,
	lists: (filters?: Record<string, unknown>) =>
		[...advertisementsKeys.all, "list", filters] as const,
	detail: (id: number) => [...advertisementsKeys.all, "detail", id] as const,
};

export const ALL = "all";

export const TYPE_ITEMS = [
	{ value: ALL, label: "All types" },
	...AD_TYPES.map((t) => ({ value: t, label: t })),
];
export const PLACEMENT_ITEMS = [
	{ value: ALL, label: "All placements" },
	...AD_PLACEMENTS.map((p) => ({ value: p, label: p })),
];
export const SCREEN_ITEMS = [
	{ value: ALL, label: "All screens" },
	...AD_SCREENS.map((s) => ({ value: s, label: s })),
];
export const STATUS_ITEMS = [
	{ value: ALL, label: "All statuses" },
	{ value: "published", label: "Published" },
	{ value: "draft", label: "Draft" },
];
