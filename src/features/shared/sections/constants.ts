/** Sentinel value for the "Whole course" choice in a section picker form. */
export const WHOLE_COURSE_VALUE = "course";

/** Sentinel value for the "All sections" choice in a section filter. */
export const ALL_SECTIONS_VALUE = "all";

export const sectionOptionsKeys = {
	all: ["section-options"] as const,
	list: (courseId: string, kind?: string) =>
		[...sectionOptionsKeys.all, courseId, kind ?? "unknown"] as const,
};

/** Query-key factory for the per-section student roster. */
export const sectionStudentsKeys = {
	all: ["section-students"] as const,
	list: (sectionId: string, params?: Record<string, unknown>) =>
		[...sectionStudentsKeys.all, sectionId, params] as const,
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

/**
 * Sentinel scope value for "target one or more specific students". Choosing it
 * reveals a multi-select checklist; on submit the form sends `studentIds`
 * rather than any single section/lesson/student scope field.
 */
export const SPECIFIC_STUDENTS_VALUE = "specific-students";

export interface ScopePayload {
	sectionId?: number;
	lessonId?: number;
	studentId?: string;
}

/** True when the scope picker is set to the "Specific students…" option. */
export function isSpecificStudentsScope(value?: string): boolean {
	return value === SPECIFIC_STUDENTS_VALUE;
}

/**
 * A combined scope picker binds a single string field: the whole-course
 * sentinel, the specific-students sentinel, or a `section:<id>` /
 * `lesson:<id>` / `student:<id>` prefixed value. Convert it to the (at most
 * one) single-scope field the API expects. The specific-students case carries
 * no single-scope field — the form sends a `studentIds` array instead.
 */
export function toScopePayload(value?: string): ScopePayload {
	if (!value || value === WHOLE_COURSE_VALUE) return {};
	if (value === SPECIFIC_STUDENTS_VALUE) return {};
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

/** Combines section/lesson options into one prefixed, labeled list for the
 * scope `SelectField`, behind the "Whole course" sentinel option. When
 * `includeStudents` is set, a single "Specific students…" option is appended;
 * picking it reveals a multi-student checklist (the form sends `studentIds`). */
export function buildScopeOptions(groups: {
	sections: ScopeSubOption[];
	lessons: ScopeSubOption[];
	includeStudents?: boolean;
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
		...(groups.includeStudents
			? [{ value: SPECIFIC_STUDENTS_VALUE, label: "Specific students…" }]
			: []),
	];
}
