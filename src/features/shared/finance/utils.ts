export const formatMoney = (value?: string | null) =>
	value != null && value !== "" ? `$${Number(value).toLocaleString()}` : "-";

export const formatDateTime = (value?: string | null) =>
	value ? new Date(value).toLocaleString() : "-";
