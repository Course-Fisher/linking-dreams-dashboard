import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

export function externalUrl(url: string | null | undefined): string {
	const trimmed = url?.trim() ?? "";
	if (!trimmed) return "";
	if (/^[a-z][a-z\d+.-]*:(?!\d)/i.test(trimmed)) return trimmed;
	return `https://${trimmed.replace(/^\/+/, "")}`;
}
