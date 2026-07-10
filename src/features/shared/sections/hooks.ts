import { useQuery } from "@tanstack/react-query";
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

/**
 * Section options for a create/edit form, with a leading "Whole course" choice
 * (the default) so an item can be left course-wide.
 */
export function useSectionFieldOptions(courseId: string): SectionOption[] {
	const { options } = useSectionOptions(courseId);
	return [{ value: WHOLE_COURSE_VALUE, label: "Whole course" }, ...options];
}
