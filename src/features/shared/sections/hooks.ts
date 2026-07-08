import { useQuery } from "@tanstack/react-query";
import { getCurrentOrganizationOptions } from "#/features/shared/organization/queries";
import { WHOLE_COURSE_VALUE } from "./constants";
import { getCourseSectionsOptions } from "./queries";

export interface SectionOption {
	value: string;
	label: string;
}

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

export function useSectionFieldOptions(courseId: string): SectionOption[] {
	const { options } = useSectionOptions(courseId);
	return [{ value: WHOLE_COURSE_VALUE, label: "Whole course" }, ...options];
}
