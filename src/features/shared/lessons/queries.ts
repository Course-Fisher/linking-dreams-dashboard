import { queryOptions } from "@tanstack/react-query";
import type { OrganizationKind } from "#/features/shared/sections/services";
import { fetchSectionLessons } from "./services";

export const lessonOptionsKeys = {
	all: ["lesson-options"] as const,
	list: (sectionId: string, kind?: string) =>
		[...lessonOptionsKeys.all, sectionId, kind ?? "unknown"] as const,
};

export const getSectionLessonsOptions = (
	sectionId: string,
	kind?: OrganizationKind,
) =>
	queryOptions({
		queryKey: lessonOptionsKeys.list(sectionId, kind),
		queryFn: () => fetchSectionLessons(sectionId, kind as OrganizationKind),
		enabled: !!kind && sectionId.length > 0,
		staleTime: 5 * 60 * 1000,
	});
