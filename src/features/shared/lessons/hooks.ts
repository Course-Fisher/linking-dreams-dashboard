import { useQueries, useQuery } from "@tanstack/react-query";
import { getCurrentOrganizationOptions } from "#/features/shared/organization/queries";
import { useSectionOptions } from "#/features/shared/sections/hooks";
import { getSectionLessonsOptions } from "./queries";

export interface LessonOption {
	value: string;
	label: string;
}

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
