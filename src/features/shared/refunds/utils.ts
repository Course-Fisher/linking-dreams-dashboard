import type { ComponentProps } from "react";
import type { Badge } from "#/components/ui/badge";

type BadgeVariant = ComponentProps<typeof Badge>["variant"];

export const refundStatusVariant = (status: string): BadgeVariant => {
	switch (status) {
		case "approved":
			return "success";
		case "pending":
			return "warning";
		case "rejected":
			return "danger";
		default:
			return "neutral";
	}
};
