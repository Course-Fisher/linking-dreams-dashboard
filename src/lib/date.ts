import { getLocale, INTL_LOCALES } from "#/lib/i18n/locale";

export type DateInput = string | number | Date | null | undefined;

export const NO_DATE = "-";

function toDate(value: DateInput): Date | null {
	if (value == null || value === "") return null;
	const date = value instanceof Date ? value : new Date(value);
	return Number.isNaN(date.getTime()) ? null : date;
}

const dateFormatters = new Map<string, Intl.DateTimeFormat>();

function formatter(options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
	const locale = INTL_LOCALES[getLocale()];
	const cacheKey = `${locale}:${JSON.stringify(options)}`;
	let cached = dateFormatters.get(cacheKey);
	if (!cached) {
		cached = new Intl.DateTimeFormat(locale, options);
		dateFormatters.set(cacheKey, cached);
	}
	return cached;
}

export function formatDate(value: DateInput, fallback = NO_DATE): string {
	const date = toDate(value);
	return date ? formatter({ dateStyle: "medium" }).format(date) : fallback;
}

export function formatDateTime(value: DateInput, fallback = NO_DATE): string {
	const date = toDate(value);
	return date
		? formatter({ dateStyle: "medium", timeStyle: "short" }).format(date)
		: fallback;
}

export function formatTime(value: DateInput, fallback = NO_DATE): string {
	const date = toDate(value);
	return date ? formatter({ timeStyle: "short" }).format(date) : fallback;
}

const relativeFormatters = new Map<string, Intl.RelativeTimeFormat>();

function relativeFormatter(): Intl.RelativeTimeFormat {
	const locale = INTL_LOCALES[getLocale()];
	let cached = relativeFormatters.get(locale);
	if (!cached) {
		cached = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
		relativeFormatters.set(locale, cached);
	}
	return cached;
}

const RELATIVE_UNITS: Array<[Intl.RelativeTimeFormatUnit, number]> = [
	["year", 365 * 24 * 60 * 60 * 1000],
	["month", 30 * 24 * 60 * 60 * 1000],
	["week", 7 * 24 * 60 * 60 * 1000],
	["day", 24 * 60 * 60 * 1000],
	["hour", 60 * 60 * 1000],
	["minute", 60 * 1000],
	["second", 1000],
];

export function formatRelativeTime(
	value: DateInput,
	fallback = NO_DATE,
): string {
	const date = toDate(value);
	if (!date) return fallback;

	const deltaMs = date.getTime() - Date.now();
	const absMs = Math.abs(deltaMs);

	for (const [unit, unitMs] of RELATIVE_UNITS) {
		if (absMs >= unitMs) {
			return relativeFormatter().format(Math.trunc(deltaMs / unitMs), unit);
		}
	}

	return relativeFormatter().format(0, "second");
}
