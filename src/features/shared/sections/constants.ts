/** Sentinel value for the "Whole course" choice in a section picker form. */
export const WHOLE_COURSE_VALUE = "course";

/** Sentinel value for the "All sections" choice in a section filter. */
export const ALL_SECTIONS_VALUE = "all";

export const sectionOptionsKeys = {
	all: ["section-options"] as const,
	list: (courseId: string, kind?: string) =>
		[...sectionOptionsKeys.all, courseId, kind ?? "unknown"] as const,
};

/**
 * A form section picker binds a string field. Convert it to the number the API
 * expects — or `undefined` for a course-wide item (the "Whole course" choice).
 */
export function toSectionIdPayload(value?: string): number | undefined {
	if (!value || value === WHOLE_COURSE_VALUE) return undefined;
	const parsed = Number(value);
	return Number.isFinite(parsed) ? parsed : undefined;
}

/**
 * A section filter binds a string. Convert it to the `?sectionId=` query param —
 * or `undefined` for "All sections".
 */
export function toSectionFilterParam(value?: string): number | undefined {
	if (!value || value === ALL_SECTIONS_VALUE) return undefined;
	const parsed = Number(value);
	return Number.isFinite(parsed) ? parsed : undefined;
}
