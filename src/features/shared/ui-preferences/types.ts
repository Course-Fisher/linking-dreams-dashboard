export type FontScale = "sm" | "md" | "lg" | "xl";
export type Density = "compact" | "comfortable" | "spacious";
export type Radius = "none" | "sm" | "md" | "lg" | "full";
export type ContentWidth = "compact" | "default" | "wide" | "full";
export type Accent =
	| "default"
	| "teal"
	| "blue"
	| "violet"
	| "rose"
	| "amber"
	| "emerald"
	| "slate";

export interface IUiPreferences {
	fontScale: FontScale;
	density: Density;
	radius: Radius;
	accent: Accent;
	contentWidth: ContentWidth;
	reducedMotion: boolean;
}
