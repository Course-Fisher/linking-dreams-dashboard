import { createIsomorphicFn } from "@tanstack/react-start";
import { getCookie } from "@tanstack/react-start/server";
import { UI_PREFERENCE_DEFAULTS, UI_PREFERENCES_COOKIE } from "./constants";
import type { IUiPreferences } from "./types";

const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

const COOKIE_FIELDS = [
	"fontScale",
	"density",
	"radius",
	"accent",
	"contentWidth",
	"reducedMotion",
] as const;

const ALLOWED: Record<(typeof COOKIE_FIELDS)[number], readonly string[]> = {
	fontScale: ["sm", "md", "lg", "xl"],
	density: ["compact", "comfortable", "spacious"],
	radius: ["none", "sm", "md", "lg", "full"],
	accent: [
		"default",
		"teal",
		"blue",
		"violet",
		"rose",
		"amber",
		"emerald",
		"slate",
	],
	contentWidth: ["compact", "default", "wide", "full"],
	reducedMotion: ["0", "1"],
};

const ACCENT_HUES: Record<string, number> = {
	default: 354.3,
	teal: 182.5,
	blue: 259.8,
	violet: 292.7,
	rose: 354.3,
	amber: 75.8,
	emerald: 163.2,
	slate: 257.4,
};

export function serializePreferences(preferences: IUiPreferences): string {
	return [
		preferences.fontScale,
		preferences.density,
		preferences.radius,
		preferences.accent,
		preferences.contentWidth,
		preferences.reducedMotion ? "1" : "0",
	].join(".");
}

export function parsePreferences(
	raw: string | null | undefined,
): IUiPreferences {
	if (!raw) return UI_PREFERENCE_DEFAULTS;

	const parts = raw.split(".");
	const result = { ...UI_PREFERENCE_DEFAULTS };

	COOKIE_FIELDS.forEach((field, index) => {
		const value = parts[index];
		if (!value || !ALLOWED[field].includes(value)) return;
		if (field === "reducedMotion") {
			result.reducedMotion = value === "1";
		} else {
			(result as Record<string, unknown>)[field] = value;
		}
	});

	return result;
}

function readCookiePreferences(cookieHeader: string | undefined) {
	if (!cookieHeader) return UI_PREFERENCE_DEFAULTS;
	const match = cookieHeader.match(
		new RegExp(`(?:^|;\\s*)${UI_PREFERENCES_COOKIE}=([^;]*)`),
	);
	return parsePreferences(
		match?.[1] ? decodeURIComponent(match[1]) : undefined,
	);
}

export const getInitialUiPreferences = createIsomorphicFn()
	.server(
		(): IUiPreferences => parsePreferences(getCookie(UI_PREFERENCES_COOKIE)),
	)
	.client(
		(): IUiPreferences =>
			readCookiePreferences(
				typeof document === "undefined" ? undefined : document.cookie,
			),
	);

export function writePreferencesCookie(preferences: IUiPreferences) {
	if (typeof document === "undefined") return;
	// biome-ignore lint/suspicious/noDocumentCookie: sync write, the paint that follows reads it back
	document.cookie = `${UI_PREFERENCES_COOKIE}=${serializePreferences(preferences)}; path=/; max-age=${ONE_YEAR_SECONDS}; samesite=lax`;
}

export function applyUiPreferences(preferences: IUiPreferences) {
	if (typeof document === "undefined") return;
	const root = document.documentElement;
	root.dataset.fontScale = preferences.fontScale;
	root.dataset.density = preferences.density;
	root.dataset.radiusScale = preferences.radius;
	root.dataset.accent = preferences.accent;
	root.dataset.contentWidth = preferences.contentWidth;
	if (preferences.reducedMotion) {
		root.dataset.reducedMotion = "true";
	} else {
		delete root.dataset.reducedMotion;
	}
	const accentHue = ACCENT_HUES[preferences.accent] ?? 354.3;
	root.style.setProperty("--accent-hue", String(accentHue));
}

export const UI_PREFERENCES_INIT_SCRIPT = `(function(){try{var m=document.cookie.match(/(?:^|;\\s*)${UI_PREFERENCES_COOKIE}=([^;]*)/);var p=(m&&m[1]?decodeURIComponent(m[1]):'').split('.');var A=${JSON.stringify(
	Object.values(ALLOWED),
)};var D=${JSON.stringify(
	COOKIE_FIELDS.map((field) =>
		field === "reducedMotion" ? "0" : String(UI_PREFERENCE_DEFAULTS[field]),
	),
)};var K=['font-scale','density','radius-scale','accent','content-width'];var e=document.documentElement;for(var i=0;i<5;i++){var v=p[i]&&A[i].indexOf(p[i])>-1?p[i]:D[i];e.setAttribute('data-'+K[i],v)}if(p[5]==='1'){e.setAttribute('data-reduced-motion','true')}var H=${JSON.stringify(
	ACCENT_HUES,
)};var accent=p[3]&&A[3].indexOf(p[3])>-1?p[3]:D[3];e.style.setProperty('--accent-hue',H[accent]||354.3)}catch(e){}})();`;
