import { queryOptions, useQuery } from "@tanstack/react-query";
import { axiosInstance } from "#/lib/api-client";
import { LOCALES, type Locale, useLocaleStore } from "./locale";
import { fallbackMessages, type MessageKey } from "./messages.generated";

export {
	DEFAULT_LOCALE,
	getInitialLocale,
	getLocale,
	INTL_LOCALES,
	isLocale,
	LOCALE_COOKIE,
	LOCALE_LABELS,
	LOCALES,
	type Locale,
	normalizeLocale,
	useLocaleStore,
} from "./locale";
export type { MessageKey } from "./messages.generated";

export type TranslationValues = Record<string, string | number>;

type Dictionary = Record<string, string>;

async function fetchDictionary(locale: Locale): Promise<Dictionary> {
	const { data } = await axiosInstance.get<Dictionary>(`/i18n/${locale}`);
	return data;
}

export const dictionaryKeys = {
	all: ["i18n"] as const,
	dictionary: (locale: Locale) => ["i18n", "dictionary", locale] as const,
};

export const getDictionaryOptions = (locale: Locale) =>
	queryOptions({
		queryKey: dictionaryKeys.dictionary(locale),
		queryFn: () => fetchDictionary(locale),
		staleTime: 10 * 60 * 1000,
		gcTime: 60 * 60 * 1000,
		retry: 1,
	});

function interpolate(template: string, values?: TranslationValues): string {
	if (!values) return template;
	return template.replace(/\{(\w+)\}/g, (whole, name: string) =>
		name in values ? String(values[name]) : whole,
	);
}

export function resolveMessage(
	dictionary: Dictionary | undefined,
	key: MessageKey,
	values?: TranslationValues,
): string {
	const template = dictionary?.[key] ?? fallbackMessages[key] ?? key;
	return interpolate(template, values);
}

export function useTranslation() {
	const locale = useLocaleStore((state) => state.locale);
	const setLocale = useLocaleStore((state) => state.setLocale);
	const { data: dictionary } = useQuery(getDictionaryOptions(locale));

	return {
		locale,
		setLocale,
		locales: LOCALES,
		t: (key: MessageKey, values?: TranslationValues) =>
			resolveMessage(dictionary, key, values),
	};
}

export function translate(key: MessageKey, values?: TranslationValues): string {
	return interpolate(fallbackMessages[key] ?? key, values);
}
