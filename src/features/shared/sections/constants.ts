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

/** Value prefixes for the combined course/section/lesson/student scope picker. */
export const SCOPE_PREFIX = {
	section: "section:",
	lesson: "lesson:",
	student: "student:",
} as const;

export interface ScopePayload {
	sectionId?: number;
	lessonId?: number;
	studentId?: string;
}

/**
 * A combined scope picker binds a single string field: the whole-course
 * sentinel, or a `section:<id>` / `lesson:<id>` / `student:<id>` prefixed
 * value. Convert it to the (at most one) scope field the API expects.
 */
export function toScopePayload(value?: string): ScopePayload {
	if (!value || value === WHOLE_COURSE_VALUE) return {};
	if (value.startsWith(SCOPE_PREFIX.section)) {
		const id = Number(value.slice(SCOPE_PREFIX.section.length));
		return Number.isFinite(id) ? { sectionId: id } : {};
	}
	if (value.startsWith(SCOPE_PREFIX.lesson)) {
		const id = Number(value.slice(SCOPE_PREFIX.lesson.length));
		return Number.isFinite(id) ? { lessonId: id } : {};
	}
	if (value.startsWith(SCOPE_PREFIX.student)) {
		return { studentId: value.slice(SCOPE_PREFIX.student.length) };
	}
	return {};
}

interface ScopeSubOption {
	value: string;
	label: string;
}

/** Combines section/lesson/student options into one prefixed, labeled list
 * for the scope `SelectField`, behind the "Whole course" sentinel option. */
export function buildScopeOptions(groups: {
	sections: ScopeSubOption[];
	lessons: ScopeSubOption[];
	students: ScopeSubOption[];
}) {
	return [
		{ value: WHOLE_COURSE_VALUE, label: "Whole course" },
		...groups.sections.map((s) => ({
			value: `${SCOPE_PREFIX.section}${s.value}`,
			label: `Section: ${s.label}`,
		})),
		...groups.lessons.map((l) => ({
			value: `${SCOPE_PREFIX.lesson}${l.value}`,
			label: `Lesson: ${l.label}`,
		})),
		...groups.students.map((s) => ({
			value: `${SCOPE_PREFIX.student}${s.value}`,
			label: `Student: ${s.label}`,
		})),
	];
}
