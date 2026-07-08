import { queryOptions } from "@tanstack/react-query";
import { sectionOptionsKeys } from "./constants";
import { fetchCourseSections, type OrganizationKind } from "./services";

export const getCourseSectionsOptions = (
	courseId: string,
	kind?: OrganizationKind,
) =>
	queryOptions({
		queryKey: sectionOptionsKeys.list(courseId, kind),
		queryFn: () => fetchCourseSections(courseId, kind as OrganizationKind),
		enabled: !!kind && courseId.length > 0,
		staleTime: 5 * 60 * 1000,
	});
