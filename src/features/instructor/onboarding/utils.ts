export const parseCommaList = (value: string | null | undefined) =>
	(value ?? "")
		.split(",")
		.map((item) => item.trim())
		.filter(Boolean);

export const serializeCommaList = (items: string[]) =>
	items
		.map((item) => item.trim())
		.filter(Boolean)
		.join(", ");
