/**
 * `expertiseAreas` is a plain text column, and admin review renders it
 * verbatim — so the chip editor's list is stored as readable comma-separated
 * text rather than JSON, which would show up as `["react"]` to a reviewer.
 */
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
