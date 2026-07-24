export type NumericInput = string | number | null | undefined;

export const NO_VALUE = "-";

function toNumber(value: NumericInput): number | null {
	if (value == null || value === "") return null;
	const n = typeof value === "number" ? value : Number(value);
	return Number.isFinite(n) ? n : null;
}

export function formatMoney(value: NumericInput, fallback = NO_VALUE): string {
	const n = toNumber(value);
	return n == null ? fallback : `NPR ${n.toLocaleString()}`;
}

export function formatNumber(value: NumericInput, fallback = NO_VALUE): string {
	const n = toNumber(value);
	return n == null ? fallback : n.toLocaleString();
}

export function formatPercent(
	value: NumericInput,
	fallback = NO_VALUE,
): string {
	const n = toNumber(value);
	return n == null ? fallback : `${n}%`;
}
