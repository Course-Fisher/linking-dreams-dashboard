import {
	ArrowDownLeftIcon,
	ArrowUpRightIcon,
	HandCoinsIcon,
	type LucideIcon,
	SlidersHorizontalIcon,
} from "lucide-react";
import type { IDaybookEntryType } from "./types";

export const financeKeys = {
	all: ["finance"] as const,
	instructors: (params?: { from?: string; to?: string }) =>
		[...financeKeys.all, "instructors", params ?? {}] as const,
	instructor: (instructorId: string) =>
		[...financeKeys.all, "instructor", instructorId] as const,
	overview: () => [...financeKeys.all, "overview"] as const,
	payoutPreview: (instructorId?: string) =>
		[...financeKeys.all, "next-payout", instructorId] as const,
	settlements: (instructorId?: string, page?: number) =>
		[...financeKeys.all, "settlements", instructorId, page] as const,
	settlementEntries: (settlementId: number, page?: number) =>
		[...financeKeys.all, "settlements", settlementId, "entries", page] as const,
	daybook: (params?: Record<string, unknown>) =>
		[...financeKeys.all, "daybook", params] as const,
	daybookSummary: (params?: Record<string, unknown>) =>
		[...financeKeys.all, "daybook", "summary", params] as const,
	statement: (params?: Record<string, unknown>) =>
		[...financeKeys.all, "statement", params] as const,
	statementSummary: (params?: Record<string, unknown>) =>
		[...financeKeys.all, "statement", "summary", params] as const,
	ledger: (params?: Record<string, unknown>) =>
		[...financeKeys.all, "ledger", params] as const,
	earnings: (params?: Record<string, unknown>) =>
		[...financeKeys.all, "earnings", params] as const,
	balanceHistory: (params?: Record<string, unknown>) =>
		[...financeKeys.all, "balance-history", params] as const,
};

export interface DaybookTypeMeta {
	label: string;
	description: string;
	icon: LucideIcon;
	variant: "default" | "secondary" | "destructive" | "warning";
}

export const DAYBOOK_ENTRY_TYPES: Record<IDaybookEntryType, DaybookTypeMeta> = {
	sale: {
		label: "Sale",
		description: "A student paid for a course or live class",
		icon: ArrowUpRightIcon,
		variant: "default",
	},
	refund: {
		label: "Refund",
		description: "An approved refund reversed a sale",
		icon: ArrowDownLeftIcon,
		variant: "destructive",
	},
	payout: {
		label: "Payout",
		description: "Money released to the instructor",
		icon: HandCoinsIcon,
		variant: "secondary",
	},
	adjustment: {
		label: "Adjustment",
		description: "A manual correction booked by an admin",
		icon: SlidersHorizontalIcon,
		variant: "warning",
	},
};

export const DAYBOOK_TYPE_ITEMS = [
	{ value: "all", label: "All entries" },
	...Object.entries(DAYBOOK_ENTRY_TYPES).map(([value, meta]) => ({
		value,
		label: meta.label,
	})),
];
