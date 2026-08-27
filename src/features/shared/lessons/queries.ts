import { queryOptions } from "@tanstack/react-query";
import type { Persona } from "#/lib/persona";
import { fetchSectionLessons } from "./services";

export const lessonOptionsKeys = {
	all: ["lesson-options"] as const,
	list: (sectionId: string, persona?: string) =>
		[...lessonOptionsKeys.all, sectionId, persona ?? "unknown"] as const,
};

export const getSectionLessonsOptions = (
	sectionId: string,
	persona?: Persona,
) =>
	queryOptions({
		queryKey: lessonOptionsKeys.list(sectionId, persona),
		queryFn: () => fetchSectionLessons(sectionId),
		enabled: sectionId.length > 0,
		staleTime: 5 * 60 * 1000,
	});
