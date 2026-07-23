import type { ComponentProps } from "react";
import type { Badge } from "#/components/ui/badge";

type BadgeVariant = ComponentProps<typeof Badge>["variant"];

export const enrollmentStatusVariant = (status: string): BadgeVariant => {
	switch (status) {
		case "active":
			return "info";
		case "completed":
			return "success";
		case "refunded":
			return "neutral";
		default:
			return "neutral";
	}
};

export const transactionStatusVariant = (status: string): BadgeVariant => {
	switch (status) {
		case "completed":
			return "success";
		case "pending":
			return "warning";
		case "failed":
			return "danger";
		default:
			return "neutral";
	}
};
