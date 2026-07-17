import { format, formatDistanceToNow, isValid } from "date-fns";

/** Anything a date can arrive as from the API (ISO string), the UI, or a raw
 * timestamp. `null`/`undefined`/`""` are treated as "no date". */
export type DateInput = string | number | Date | null | undefined;

/** Rendered for a missing or unparseable date, so callers don't each invent
 * their own placeholder. */
export const NO_DATE = "—";

function toDate(value: DateInput): Date | null {
	if (value == null || value === "") return null;
	const date = value instanceof Date ? value : new Date(value);
	return isValid(date) ? date : null;
}

/** Calendar date, no time — e.g. `Jul 17, 2026`. */
export function formatDate(value: DateInput, fallback = NO_DATE): string {
	const date = toDate(value);
	return date ? format(date, "MMM d, yyyy") : fallback;
}

/** Date with time — e.g. `Jul 17, 2026 at 9:21 PM`. */
export function formatDateTime(value: DateInput, fallback = NO_DATE): string {
	const date = toDate(value);
	return date ? format(date, "MMM d, yyyy 'at' h:mm a") : fallback;
}

/** Time only — e.g. `9:21 PM`. */
export function formatTime(value: DateInput, fallback = NO_DATE): string {
	const date = toDate(value);
	return date ? format(date, "h:mm a") : fallback;
}

/** Relative to now — e.g. `2 days ago`, `in 3 hours`. */
export function formatRelativeTime(
	value: DateInput,
	fallback = NO_DATE,
): string {
	const date = toDate(value);
	return date ? formatDistanceToNow(date, { addSuffix: true }) : fallback;
}
