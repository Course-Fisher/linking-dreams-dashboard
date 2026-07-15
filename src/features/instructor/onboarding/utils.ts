export const parseExpertiseAreas = (value: string | null | undefined) =>
	(value ?? "")
		.split(",")
		.map((area) => area.trim())
		.filter(Boolean);

export const serializeExpertiseAreas = (areas: string[]) =>
	areas
		.map((area) => area.trim())
		.filter(Boolean)
		.join(", ");
