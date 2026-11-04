import { getLocale, INTL_LOCALES } from "#/lib/i18n/locale";

export type NumericInput = string | number | null | undefined;

export const NO_VALUE = "-";

function toNumber(value: NumericInput): number | null {
	if (value == null || value === "") return null;
	const n = typeof value === "number" ? value : Number(value);
	return Number.isFinite(n) ? n : null;
}

const numberFormatters = new Map<string, Intl.NumberFormat>();

function formatter(options?: Intl.NumberFormatOptions): Intl.NumberFormat {
	const locale = INTL_LOCALES[getLocale()];
	const cacheKey = `${locale}:${JSON.stringify(options ?? {})}`;
	let cached = numberFormatters.get(cacheKey);
	if (!cached) {
		cached = new Intl.NumberFormat(locale, options);
		numberFormatters.set(cacheKey, cached);
	}
	return cached;
}

export function formatMoney(value: NumericInput, fallback = NO_VALUE): string {
	const n = toNumber(value);
	return n == null
		? fallback
		: formatter({
				style: "currency",
				currency: "NPR",
				currencyDisplay: "code",
				minimumFractionDigits: 0,
				maximumFractionDigits: 2,
			}).format(n);
}

export function formatNumber(value: NumericInput, fallback = NO_VALUE): string {
	const n = toNumber(value);
	return n == null ? fallback : formatter().format(n);
}

export function formatPercent(
	value: NumericInput,
	fallback = NO_VALUE,
): string {
	const n = toNumber(value);
	if (n == null) return fallback;
	return formatter({
		style: "percent",
		maximumFractionDigits: 2,
	}).format(n / 100);
}
