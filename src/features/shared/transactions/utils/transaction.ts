import type { ITransaction } from "#/features/shared/transactions/types.ts";

export const transactionStatusBadge: Record<
	ITransaction["status"],
	{ label: string; className: string }
> = {
	pending: {
		label: "Pending",
		className:
			"bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
	},
	completed: {
		label: "Completed",
		className:
			"bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
	},
	failed: {
		label: "Failed",
		className: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
	},
	refunded: {
		label: "Refunded",
		className: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200",
	},
};
