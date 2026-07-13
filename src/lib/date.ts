import { format, formatDistanceToNow, isValid } from "date-fns";

export type DateInput = string | number | Date | null | undefined;

export const NO_DATE = "-";

function toDate(value: DateInput): Date | null {
	if (value == null || value === "") return null;
	const date = value instanceof Date ? value : new Date(value);
	return isValid(date) ? date : null;
}

export function formatDate(value: DateInput, fallback = NO_DATE): string {
	const date = toDate(value);
	return date ? format(date, "MMM d, yyyy") : fallback;
}

export function formatDateTime(value: DateInput, fallback = NO_DATE): string {
	const date = toDate(value);
	return date ? format(date, "MMM d, yyyy 'at' h:mm a") : fallback;
}

export function formatTime(value: DateInput, fallback = NO_DATE): string {
	const date = toDate(value);
	return date ? format(date, "h:mm a") : fallback;
}

export function formatRelativeTime(
	value: DateInput,
	fallback = NO_DATE,
): string {
	const date = toDate(value);
	return date ? formatDistanceToNow(date, { addSuffix: true }) : fallback;
}
