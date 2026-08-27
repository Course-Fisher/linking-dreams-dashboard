import { queryOptions } from "@tanstack/react-query";
import type { Persona } from "#/lib/persona";
import { sectionOptionsKeys } from "./constants";
import { fetchCourseSections } from "./services";

export const getCourseSectionsOptions = (courseId: string, persona?: Persona) =>
	queryOptions({
		queryKey: sectionOptionsKeys.list(courseId, persona),
		queryFn: () => fetchCourseSections(courseId),
		enabled: courseId.length > 0,
		staleTime: 5 * 60 * 1000,
	});
