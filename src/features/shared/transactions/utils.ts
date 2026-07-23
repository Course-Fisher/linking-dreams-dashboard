import type { ComponentProps } from "react";
import type { Badge } from "#/components/ui/badge";
import type { ITransactionStatus } from "./types";

type BadgeVariant = ComponentProps<typeof Badge>["variant"];

export const transactionStatusVariant = (
	status: ITransactionStatus,
): BadgeVariant => {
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
