/**
 * Centralized number & currency formatting, so every list, card, chart, and
 * dialog renders figures the same way. Dates live in `#/lib/date`.
 */

/** Anything a numeric value arrives as from the API (string), the UI, or a raw
 * number. `null`/`undefined`/`""` and non-finite values are treated as "no
 * value". */
export type NumericInput = string | number | null | undefined;

/** Rendered for a missing or unparseable value, so callers don't each invent
 * their own placeholder. */
export const NO_VALUE = "—";

function toNumber(value: NumericInput): number | null {
	if (value == null || value === "") return null;
	const n = typeof value === "number" ? value : Number(value);
	return Number.isFinite(n) ? n : null;
}

/** Currency — e.g. `$1,250`. Used for prices, revenue, spend, totals. */
export function formatMoney(value: NumericInput, fallback = NO_VALUE): string {
	const n = toNumber(value);
	return n == null ? fallback : `$${n.toLocaleString()}`;
}

/** Grouped number, no currency — e.g. `1,250`. */
export function formatNumber(value: NumericInput, fallback = NO_VALUE): string {
	const n = toNumber(value);
	return n == null ? fallback : n.toLocaleString();
}

/** Percentage — e.g. `82%`. Pass the whole-number percent (82, not 0.82). */
export function formatPercent(
	value: NumericInput,
	fallback = NO_VALUE,
): string {
	const n = toNumber(value);
	return n == null ? fallback : `${n}%`;
}
