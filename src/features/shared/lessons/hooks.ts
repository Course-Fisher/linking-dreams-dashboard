import { useQueries, useQuery } from "@tanstack/react-query";
import { getCurrentOrganizationOptions } from "#/features/shared/organization/queries";
import { useSectionOptions } from "#/features/shared/sections/hooks";
import { getSectionLessonsOptions } from "./queries";

export interface LessonOption {
	value: string;
	label: string;
}

/**
 * Lesson options for a scope picker, fetched across every section of the
 * course (a lesson doesn't have its own top-level listing endpoint — only
 * per-section). No "Whole course" entry; combine with section/student
 * options in the caller as needed.
 */
export function useLessonFieldOptions(courseId: string): LessonOption[] {
	const { data: organization } = useQuery(getCurrentOrganizationOptions());
	const { sections } = useSectionOptions(courseId);

	const lessonQueries = useQueries({
		queries: sections.map((section) =>
			getSectionLessonsOptions(section.id, organization?.kind),
		),
	});

	return sections.flatMap(
		(_section, i) =>
			lessonQueries[i]?.data?.data.map((lesson) => ({
				value: String(lesson.id),
				label: lesson.title,
			})) ?? [],
	);
}
