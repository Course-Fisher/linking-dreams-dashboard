import type { ITransactionStatus } from "./types";

type BadgeVariant = "default" | "secondary" | "destructive" | "outline";

export const transactionStatusVariant = (
	status: ITransactionStatus,
): BadgeVariant => {
	switch (status) {
		case "completed":
			return "default";
		case "pending":
			return "secondary";
		case "failed":
			return "destructive";
		default:
			return "outline";
	}
};
