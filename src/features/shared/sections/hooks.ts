import { useQuery } from "@tanstack/react-query";
import { getCourseStudentsOptions } from "#/features/shared/courses/queries";
import { getCurrentOrganizationOptions } from "#/features/shared/organization/queries";
import { WHOLE_COURSE_VALUE } from "./constants";
import { getCourseSectionsOptions } from "./queries";

export interface SectionOption {
	value: string;
	label: string;
}

/**
 * Resolves the caller persona from the active organization and loads the
 * course's sections, exposing them as `{ value, label }` options (value is the
 * section id as a string) for use in section pickers and filters. Shared by all
 * five course-content entities to avoid duplicating fetch logic.
 */
export function useSectionOptions(courseId: string) {
	const { data: organization } = useQuery(getCurrentOrganizationOptions());
	const { data, isLoading } = useQuery(
		getCourseSectionsOptions(courseId, organization?.kind),
	);

	const sections = data?.data ?? [];
	const options: SectionOption[] = sections.map((section) => ({
		value: String(section.id),
		label: section.title,
	}));

	return { sections, options, isLoading };
}

/** A student who can be targeted by a resource/announcement. */
export interface TargetableStudent {
	id: string;
	name: string;
}

/**
 * The students a form may target, resolved against the scope it is creating in.
 *
 * Enrollment can be *partial* — a student may hold access to only some of a
 * course's sections — so the whole-course roster is the wrong list when the
 * item is being created inside a section: it would offer students who cannot
 * see that section at all. Passing `sectionId` narrows the roster; omitting it
 * means course-wide. Same endpoint either way — the scope is a parameter.
 */
export function useTargetableStudents({
	courseId,
	sectionId,
}: {
	courseId?: string;
	sectionId?: string;
}): TargetableStudent[] {
	// A picker needs the whole roster, not the roster tab's first page.
	const { data } = useQuery(
		getCourseStudentsOptions(courseId ?? "", { sectionId, limit: 100 }),
	);

	return (data?.data ?? []).map((student) => ({
		id: student.id,
		name: student.name,
	}));
}

/**
 * Section options for a create/edit form, with a leading "Whole course" choice
 * (the default) so an item can be left course-wide.
 */
export function useSectionFieldOptions(courseId: string): SectionOption[] {
	const { options } = useSectionOptions(courseId);
	return [{ value: WHOLE_COURSE_VALUE, label: "Whole course" }, ...options];
}
