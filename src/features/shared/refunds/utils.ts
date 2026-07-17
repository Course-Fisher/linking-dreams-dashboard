type BadgeVariant = "default" | "secondary" | "destructive" | "outline";

export const refundStatusVariant = (status: string): BadgeVariant => {
	switch (status) {
		case "approved":
			return "default";
		case "pending":
			return "secondary";
		case "rejected":
			return "destructive";
		default:
			return "outline";
	}
};
