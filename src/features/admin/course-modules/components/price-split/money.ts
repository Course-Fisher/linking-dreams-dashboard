export function toMinor(value: string | number | null | undefined): number {
	const n = typeof value === "number" ? value : Number(value);
	if (!Number.isFinite(n)) return 0;
	return Math.round(n * 100);
}

export function fromMinor(minor: number): number {
	return minor / 100;
}

export function toInputValue(minor: number): string {
	return fromMinor(minor).toFixed(2);
}

export function sanitizeAmount(raw: string): string {
	const cleaned = raw.replace(/[^0-9.]/g, "");
	const [whole, ...rest] = cleaned.split(".");
	return rest.length ? `${whole}.${rest.join("").slice(0, 2)}` : whole;
}

export function percentOfTarget(minor: number, targetMinor: number): number {
	if (targetMinor <= 0) return 0;
	return Math.round((minor / targetMinor) * 1000) / 10;
}
