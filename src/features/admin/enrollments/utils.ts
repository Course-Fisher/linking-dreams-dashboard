import type { ITransaction } from "./types";

type BadgeVariant = "default" | "secondary" | "destructive" | "outline";

export const enrollmentStatusVariant = (status: string): BadgeVariant => {
	switch (status) {
		case "active":
			return "default";
		case "completed":
			return "secondary";
		case "refunded":
			return "destructive";
		default:
			return "outline";
	}
};

export const transactionStatusVariant = (status: string): BadgeVariant => {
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

export const transactionStatusBadge: Record<
	ITransaction["status"],
	{ label: string; className: string }
> = {
	pending: { label: "Pending", className: "badge-warning" },
	completed: { label: "Completed", className: "badge-success" },
	failed: { label: "Failed", className: "badge-danger" },
	refunded: { label: "Refunded", className: "badge-neutral" },
};
