export const WHOLE_COURSE_VALUE = "course";

export const ALL_SECTIONS_VALUE = "all";

export const sectionOptionsKeys = {
	all: ["section-options"] as const,
	list: (courseId: string, kind?: string) =>
		[...sectionOptionsKeys.all, courseId, kind ?? "unknown"] as const,
};

export const sectionStudentsKeys = {
	all: ["section-students"] as const,
	list: (sectionId: string, params?: Record<string, unknown>) =>
		[...sectionStudentsKeys.all, sectionId, params] as const,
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

export const SCOPE_PREFIX = {
	section: "section:",
	lesson: "lesson:",
	student: "student:",
} as const;

export const SPECIFIC_STUDENTS_VALUE = "specific-students";

export interface ScopePayload {
	sectionId?: number;
	lessonId?: number;
	studentId?: string;
}

export function isSpecificStudentsScope(value?: string): boolean {
	return value === SPECIFIC_STUDENTS_VALUE;
}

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
