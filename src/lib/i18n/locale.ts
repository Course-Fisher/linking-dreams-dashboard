import { createIsomorphicFn } from "@tanstack/react-start";
import { getCookie } from "@tanstack/react-start/server";
import { create } from "zustand";
import {
	createJSONStorage,
	persist,
	type StateStorage,
} from "zustand/middleware";

export const LOCALES = ["en", "ne"] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";

export const LOCALE_LABELS: Record<Locale, string> = {
	en: "English",
	ne: "नेपाली",
};

export const INTL_LOCALES: Record<Locale, string> = {
	en: "en-US",
	ne: "ne-NP-u-nu-latn",
};

export const LOCALE_COOKIE = "linking-dreams-locale";

const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

export function isLocale(value: unknown): value is Locale {
	return LOCALES.includes(value as Locale);
}

export function normalizeLocale(raw: string | null | undefined): Locale {
	if (!raw) return DEFAULT_LOCALE;
	const language = raw.split(/[-_]/)[0]?.toLowerCase();
	return isLocale(language) ? language : DEFAULT_LOCALE;
}

function readCookieLocale(cookieHeader: string | undefined): Locale {
	if (!cookieHeader) return DEFAULT_LOCALE;
	const match = cookieHeader.match(
		new RegExp(`(?:^|;\\s*)${LOCALE_COOKIE}=([^;]*)`),
	);
	return normalizeLocale(match?.[1] ? decodeURIComponent(match[1]) : undefined);
}

export const getInitialLocale = createIsomorphicFn()
	.server((): Locale => normalizeLocale(getCookie(LOCALE_COOKIE)))
	.client(
		(): Locale =>
			readCookieLocale(
				typeof document === "undefined" ? undefined : document.cookie,
			),
	);

const cookieStorage: StateStorage = {
	getItem: () => {
		if (typeof document === "undefined") return null;
		return JSON.stringify({
			state: { locale: readCookieLocale(document.cookie) },
			version: 0,
		});
	},
	setItem: (_name, value) => {
		if (typeof document === "undefined") return;
		const parsed = JSON.parse(value) as { state?: { locale?: string } };
		const locale = normalizeLocale(parsed.state?.locale);
		// biome-ignore lint/suspicious/noDocumentCookie: sync write, see above
		document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=${ONE_YEAR_SECONDS}; samesite=lax`;
	},
	removeItem: () => {
		if (typeof document === "undefined") return;
		// biome-ignore lint/suspicious/noDocumentCookie: sync write, see setItem
		document.cookie = `${LOCALE_COOKIE}=; path=/; max-age=0; samesite=lax`;
	},
};

interface LocaleState {
	locale: Locale;
	setLocale: (locale: Locale) => void;
}

export const useLocaleStore = create<LocaleState>()(
	persist(
		(set) => ({
			locale: DEFAULT_LOCALE,
			setLocale: (locale) => set({ locale }),
		}),
		{
			name: LOCALE_COOKIE,
			storage: createJSONStorage(() => cookieStorage),
			merge: (persisted, current) => {
				const candidate = (persisted as Partial<LocaleState> | undefined)
					?.locale;
				return {
					...current,
					locale: isLocale(candidate) ? candidate : current.locale,
				};
			},
		},
	),
);

export function getLocale(): Locale {
	return useLocaleStore.getState().locale;
}
