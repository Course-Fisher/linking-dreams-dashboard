import { queryOptions, useQuery } from "@tanstack/react-query";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { axiosInstance } from "#/lib/api-client";

export const DEFAULT_LOCALE = "en";

export const LOCALE_LABELS: Record<string, string> = {
	en: "English",
	ne: "नेपाली",
};

interface LocaleState {
	locale: string;
	setLocale: (locale: string) => void;
}

export const useLocaleStore = create<LocaleState>()(
	persist(
		(set) => ({
			locale: DEFAULT_LOCALE,
			setLocale: (locale) => {
				set({ locale });
				if (typeof document !== "undefined") {
					document.documentElement.lang = locale;
				}
			},
		}),
		{ name: "linking-dreams-locale" },
	),
);

async function fetchDictionary(locale: string) {
	const { data } = await axiosInstance.get<Record<string, string>>(
		`/i18n/${locale}`,
	);
	return data;
}

async function fetchLocales() {
	const { data } = await axiosInstance.get<string[]>("/i18n/locales");
	return data;
}

export const getDictionaryOptions = (locale: string) =>
	queryOptions({
		queryKey: ["i18n", "dictionary", locale] as const,
		queryFn: () => fetchDictionary(locale),
		staleTime: 10 * 60 * 1000,
	});

export const getLocalesOptions = () =>
	queryOptions({
		queryKey: ["i18n", "locales"] as const,
		queryFn: fetchLocales,
		staleTime: 60 * 60 * 1000,
	});

export function useTranslation() {
	const locale = useLocaleStore((state) => state.locale);
	const setLocale = useLocaleStore((state) => state.setLocale);
	const { data: dictionary } = useQuery(getDictionaryOptions(locale));

	return {
		locale,
		setLocale,
		t: (key: string, fallback: string) => dictionary?.[key] ?? fallback,
	};
}
