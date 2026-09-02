import type {
	Accent,
	ContentWidth,
	Density,
	FontScale,
	IUiPreferences,
	Radius,
} from "./types";

export const uiPreferencesKeys = {
	all: ["ui-preferences"] as const,
	detail: () => [...uiPreferencesKeys.all, "detail"] as const,
};

export const UI_PREFERENCE_DEFAULTS: IUiPreferences = {
	fontScale: "md",
	density: "comfortable",
	radius: "md",
	accent: "default",
	contentWidth: "default",
	reducedMotion: false,
};

export const UI_PREFERENCES_COOKIE = "linking-dreams-ui";

interface Option<T> {
	value: T;
	label: string;
}

export const FONT_SCALE_OPTIONS: Option<FontScale>[] = [
	{ value: "sm", label: "14px" },
	{ value: "md", label: "16px" },
	{ value: "lg", label: "17px" },
	{ value: "xl", label: "18px" },
];

export const DENSITY_OPTIONS: Option<Density>[] = [
	{ value: "compact", label: "Compact" },
	{ value: "comfortable", label: "Comfortable" },
	{ value: "spacious", label: "Spacious" },
];

export const RADIUS_OPTIONS: Option<Radius>[] = [
	{ value: "none", label: "Square" },
	{ value: "sm", label: "Slight" },
	{ value: "md", label: "Default" },
	{ value: "lg", label: "Round" },
	{ value: "full", label: "Pill" },
];

export const CONTENT_WIDTH_OPTIONS: Option<ContentWidth>[] = [
	{ value: "compact", label: "Narrow" },
	{ value: "default", label: "Default" },
	{ value: "wide", label: "Wide" },
	{ value: "full", label: "Full" },
];

export const ACCENT_OPTIONS: (Option<Accent> & { swatch: string })[] = [
	{ value: "default", label: "Brand", swatch: "oklch(0.584 0.212 354.3)" },
	{ value: "teal", label: "Teal", swatch: "oklch(0.584 0.108 182.5)" },
	{ value: "blue", label: "Blue", swatch: "oklch(0.584 0.183 259.8)" },
	{ value: "violet", label: "Violet", swatch: "oklch(0.584 0.216 292.7)" },
	{ value: "rose", label: "Rose", swatch: "oklch(0.584 0.203 354.3)" },
	{ value: "amber", label: "Amber", swatch: "oklch(0.584 0.132 75.8)" },
	{ value: "emerald", label: "Emerald", swatch: "oklch(0.584 0.132 163.2)" },
	{ value: "slate", label: "Slate", swatch: "oklch(0.554 0.041 257.4)" },
];
