export const WHOLE_COURSE_VALUE = "course";

export const ALL_SECTIONS_VALUE = "all";

export const sectionOptionsKeys = {
	all: ["section-options"] as const,
	list: (courseId: string, kind?: string) =>
		[...sectionOptionsKeys.all, courseId, kind ?? "unknown"] as const,
};

export function toSectionIdPayload(value?: string): number | undefined {
	if (!value || value === WHOLE_COURSE_VALUE) return undefined;
	const parsed = Number(value);
	return Number.isFinite(parsed) ? parsed : undefined;
}

export function toSectionFilterParam(value?: string): number | undefined {
	if (!value || value === ALL_SECTIONS_VALUE) return undefined;
	const parsed = Number(value);
	return Number.isFinite(parsed) ? parsed : undefined;
}
