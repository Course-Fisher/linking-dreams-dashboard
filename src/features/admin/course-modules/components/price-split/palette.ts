export const PRICE_SPLIT_FILL = [
	"fill-price-split-1",
	"fill-price-split-2",
	"fill-price-split-3",
	"fill-price-split-4",
	"fill-price-split-5",
	"fill-price-split-6",
	"fill-price-split-7",
	"fill-price-split-8",
] as const;

export const PRICE_SPLIT_BG = [
	"bg-price-split-1",
	"bg-price-split-2",
	"bg-price-split-3",
	"bg-price-split-4",
	"bg-price-split-5",
	"bg-price-split-6",
	"bg-price-split-7",
	"bg-price-split-8",
] as const;

export const PRICE_SPLIT_STROKE = [
	"stroke-price-split-1",
	"stroke-price-split-2",
	"stroke-price-split-3",
	"stroke-price-split-4",
	"stroke-price-split-5",
	"stroke-price-split-6",
	"stroke-price-split-7",
	"stroke-price-split-8",
] as const;

export const PRICE_SPLIT_OTHER_FILL = "fill-price-split-other";
export const PRICE_SPLIT_OTHER_BG = "bg-price-split-other";
export const PRICE_SPLIT_OTHER_STROKE = "stroke-price-split-other";

const PRICE_SPLIT_COLOR_VAR = [
	"var(--price-split-1)",
	"var(--price-split-2)",
	"var(--price-split-3)",
	"var(--price-split-4)",
	"var(--price-split-5)",
	"var(--price-split-6)",
	"var(--price-split-7)",
	"var(--price-split-8)",
] as const;
const PRICE_SPLIT_OTHER_COLOR_VAR = "var(--price-split-other)";

export function priceSplitFill(index: number): string {
	return PRICE_SPLIT_FILL[index] ?? PRICE_SPLIT_OTHER_FILL;
}

export function priceSplitBg(index: number): string {
	return PRICE_SPLIT_BG[index] ?? PRICE_SPLIT_OTHER_BG;
}

export function priceSplitStroke(index: number): string {
	return PRICE_SPLIT_STROKE[index] ?? PRICE_SPLIT_OTHER_STROKE;
}

export function priceSplitColorVar(index: number): string {
	return PRICE_SPLIT_COLOR_VAR[index] ?? PRICE_SPLIT_OTHER_COLOR_VAR;
}
