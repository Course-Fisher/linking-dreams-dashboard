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

export const formatMoney = (value?: string | null) =>
	value != null && value !== "" ? `$${Number(value).toLocaleString()}` : "—";

export const formatDateTime = (value?: string | null) =>
	value ? new Date(value).toLocaleString() : "—";
